// Raw frames on standard input -> H.264 + AAC in an MP4. Uses only what macOS already has.
// encode out.mp4 width height sound.wav bitrate    Each record: Int32 time in milliseconds, then width*height*4 bytes (BGRX).
// A record with a negative time ends the video at that (positive) time.
import AVFoundation
let a = CommandLine.arguments
let url = URL(fileURLWithPath: a[1]), W = Int(a[2])!, H = Int(a[3])!, rate = Int(a[5])!
try? FileManager.default.removeItem(at: url)
let writer = try! AVAssetWriter(outputURL: url, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let video = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
  AVVideoColorPropertiesKey: [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2],
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: rate, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoMaxKeyFrameIntervalDurationKey: 4]])
video.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: video, sourcePixelBufferAttributes: [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H])
let sound = AVURLAsset(url: URL(fileURLWithPath: a[4]))
let track = sound.tracks(withMediaType: .audio)[0]
let reader = try! AVAssetReader(asset: sound)
let out = AVAssetReaderTrackOutput(track: track, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM, AVLinearPCMBitDepthKey: 16, AVLinearPCMIsFloatKey: false, AVLinearPCMIsBigEndianKey: false, AVLinearPCMIsNonInterleaved: false])
reader.add(out); reader.startReading()
let audio = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 44100, AVNumberOfChannelsKey: 1, AVEncoderBitRateKey: 64000])
audio.expectsMediaDataInRealTime = false
writer.add(video); writer.add(audio)
writer.startWriting(); writer.startSession(atSourceTime: .zero)
let done = DispatchSemaphore(value: 0)
audio.requestMediaDataWhenReady(on: DispatchQueue(label: "audio")) {
  while audio.isReadyForMoreMediaData {
    if let b = out.copyNextSampleBuffer() { audio.append(b) } else { audio.markAsFinished(); done.signal(); break }
  }
}
let input = FileHandle.standardInput, size = W * H * 4
func read(_ n: Int) -> Data? {
  var d = Data(capacity: n)
  while d.count < n { let c = input.readData(ofLength: n - d.count); if c.isEmpty { return nil }; d.append(c) }
  return d
}
var end = 0, frames = 0
while let h = read(4) {
  let ms = h.withUnsafeBytes { Int($0.loadUnaligned(as: Int32.self)) }
  if ms < 0 { end = -ms; break }
  guard let px = read(size) else { break }
  autoreleasepool {
    var pb: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
    CVPixelBufferLockBaseAddress(pb!, [])
    let row = CVPixelBufferGetBytesPerRow(pb!), base = CVPixelBufferGetBaseAddress(pb!)!
    px.withUnsafeBytes { p in for y in 0..<H { memcpy(base + y * row, p.baseAddress! + y * W * 4, W * 4) } }
    CVPixelBufferUnlockBaseAddress(pb!, [])
    while !video.isReadyForMoreMediaData { usleep(1500) }
    if !adaptor.append(pb!, withPresentationTime: CMTime(value: Int64(ms), timescale: 1000)) { print("frame refused", writer.error as Any); exit(1) }
  }
  frames += 1
}
video.markAsFinished(); done.wait()
writer.endSession(atSourceTime: CMTime(value: Int64(end), timescale: 1000))
let fin = DispatchSemaphore(value: 0)
writer.finishWriting { fin.signal() }; fin.wait()
if writer.status != .completed { print("failed", writer.error as Any); exit(1) }
print("frames", frames)
