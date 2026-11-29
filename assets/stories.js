/* Which anime episodes and manga volume each Case card's story comes from.
   Matched by the card's Japanese story title against Japanese Wikipedia:
   "名探偵コナンのアニメエピソード一覧" (TV episode numbers) and "名探偵コナンの漫画エピソード一覧" (manga volume,
   and anime episodes when the anime used a different title). Checked 2026-11-29.
   A story not listed here was not found in those lists (it may be a movie, a spin-off or a special);
   the card view then offers a search link instead of a guess.
   e: TV episode numbers, v: manga volume where the story starts, m: movie number,
   q: named after a character's line, party: anniversary card, jewel: named after the jewel in that story. */
window.CONAN_STORIES={
"大阪“3つのK”事件":{e:[238,239],v:29},"コナンと平次 恋の暗号":{e:[763,764],v:83},"17年前と同じ現場":{e:[861,862],v:89},
"ギスギスしたお茶会":{e:[770,771],v:84},"どっちの推理ショー":{e:[381,382],v:43},"怪盗キッドの絡繰箱":{e:[887,888],v:91},
"赤と黒のクラッシュ":{e:[491,492,493,494,495,496,497,498,499,500,501,502,503,504],v:56},"牧場に墜ちた火種":{e:[1053,1054],v:99},
"浪花の連続殺人事件":{e:[118],v:19},"怪盗キッドvs.最強金庫":{e:[537,538],v:64},"さざ波の魔法使い":{e:[881,882],v:92},
"謎解きは喫茶ポアロで":{e:[885,886],v:92},"怪盗キッドと四名画":{e:[469,470],v:53},"妃弁護士SOS":{e:[901,902],v:93},
"園子のアブない夏物語":{e:[153,154],v:22},"太閤名人の将棋盤":{e:[1033,1034,1035],v:98},"集められた名探偵":{e:[219],v:30},
"恋と推理の剣道大会":{e:[916,917],v:93},"ブラックインパクト！":{e:[425],v:48},"満月の夜の二元ミステリー":{e:[345],v:42},
"紅の修学旅行":{e:[927,928],v:94},"執事になった理由":{e:[1171,1172],v:104},"江戸川コナン誘拐事件":{e:[43],v:5},
"揺れる警視庁 1200万人の人質":{e:[304],v:36},"風の女神":{e:[1098,1099],v:101},"外交官殺人事件":{e:[48,49],v:10},
"プロサッカー選手脅迫事件":{e:[10],v:7},"大阪ダブルミステリー 浪花剣士と太閤の城":{e:[263],v:31},"骨董盆は隠せない":{e:[1018,1019,1020],v:97},
"狙われた唇":{e:[983,984],v:96},"緋色の真相":{e:[783],v:85},"ピアノソナタ「月光」殺人事件":{e:[11,1000,1001],v:7},
"そして人魚はいなくなった":{e:[222,223,224],v:28},"緋色の帰還":{e:[782],v:85},"青の古城探索事件":{e:[136,137],v:20},
"死亡の館、赤い壁":{e:[558,559,560,561],v:65},"千速と重悟の婚活パーティー":{e:[1115,1116],v:102},"怪盗キッドの瞬間移動魔術":{e:[515],v:61},
"水色の想い出":{e:[772,773],v:83},"囚われた刑事":{e:[205,206],v:27},"探偵甲子園":{e:[479],v:54},"赤女の悲劇":{e:[754,755,756],v:82},
"裏切りの制裁":{e:[866,867],v:90},"裏切りの矛先":{e:[866,867],v:90},"厄介な難事件":{e:[616,617,618,619,620,621],v:71},
"白の世界":{e:[176,177,178],v:24},"漆黒の特急":{e:[701,702,703,704],v:78},"揺れる心":{e:[563,564],v:65},
"閉ざされた秘密":{e:[217,218],v:28},"裏切りの街角":{e:[176,177,178],v:24},"キッドVS安室 王妃の前髪":{e:[1105,1106],v:101},
"出会っていた5人組":{v:107},"帰らざる刑事":{e:[304],v:36},"工藤新一NYの事件":{e:[286,287,288],v:34},"コナンVS怪盗キッド":{e:[76],v:16},
"あんた何者や":{e:[277,278],v:34},"邂逅":{e:[76],v:16},"緋色の疑惑":{e:[781,782,783],v:85},"コードネーム・シェリー":{e:[129],v:18},
"平成のホームズ":{e:[1],v:1},"探偵の目":{e:[1003,1004,1005],v:97},
/* added 2026-11-29 by hand from the same two lists: card titles worded differently from the episode title */
"西の名探偵vs.英語教師":{e:[277,278],v:34},"コナンvs．キッド　赤面の人魚":{e:[724,725],v:78},
"妖精の唇":{e:[983,984],v:96,jewel:1},
/* movies: Japanese Wikipedia's episode list names them as the 28th and 29th films */
"隻眼の残像":{m:28},"ハイウェイの堕天使":{m:29},
/* not a single story */
"「この勝負、もろたで工藤!!!」":{q:1},"「愛しい愛しい…宿敵さん？」":{q:1},"「またまたわたしの勝ちね！」":{q:1},
"TVアニメ「名探偵コナン」放送30周年！":{party:1}
};
/* shared helper: a short "Story" block for a Case card's Japanese title */
window.conanStoryHTML=function(jp,vi){
  function T(en,v){return vi?v:en}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
  function eps(a){var out=[],i=0;while(i<a.length){var j=i;while(j+1<a.length&&a[j+1]===a[j]+1)j++;out.push(j>i?a[i]+"–"+a[j]:String(a[i]));i=j+1}return out.join(", ")}
  var s=(window.CONAN_STORIES||{})[jp],q=encodeURIComponent("名探偵コナン "+jp);
  var link='<a href="https://ja.wikipedia.org/w/index.php?search='+q+'" target="_blank" rel="noopener">'+T("🔎 Look it up (Japanese Wikipedia)","🔎 Tra cứu (Wikipedia tiếng Nhật)")+'</a>';
  var h='<div class="story"><b>'+T("📺 The story behind this case","📺 Câu chuyện của vụ án này")+'</b><span lang="ja">'+(/^「/.test(jp)?esc(jp):"「"+esc(jp)+"」")+'</span>';
  if(s&&s.q)h+='<span>'+T("This card is named after a character's famous line, not after one story.","Lá này mang tên một câu thoại nổi tiếng của nhân vật, không phải một câu chuyện cụ thể.")+'</span>';
  else if(s&&s.party)h+='<span>'+T("A celebration card for the TV anime's 30th anniversary, not one story.","Lá kỷ niệm 30 năm phát sóng anime truyền hình, không phải một câu chuyện cụ thể.")+'</span>';
  else if(s&&s.m)h+='<span>'+T("Movie: Detective Conan film no. "+s.m,"Phim điện ảnh: Thám tử lừng danh Conan, phim thứ "+s.m)+'</span>';
  else if(s){
    if(s.jewel)h+='<span>'+T("Named after the jewel in this story.","Mang tên viên ngọc trong câu chuyện này.")+'</span>';
    if(s.e)h+='<span>'+T("Anime: episode"+(s.e.length>1?"s ":" "),"Anime: tập ")+eps(s.e)+'</span>';
    if(s.v)h+='<span>'+T("Manga: volume ","Truyện tranh: tập ")+s.v+(s.e?"":T(" (not in the TV anime yet)"," (chưa có trong anime truyền hình)"))+'</span>';
  }else h+='<span>'+T("Not found in the TV episode or manga lists. It may come from a movie, a spin-off or a special.","Không có trong danh sách tập anime hay truyện tranh. Có thể là từ phim điện ảnh, ngoại truyện hoặc tập đặc biệt.")+'</span>';
  return h+'<small>'+link+(s&&s.e?' · '+T("Episode numbers follow the Japanese broadcast.","Số tập theo bản phát sóng ở Nhật."):'')+'</small></div>';
};
