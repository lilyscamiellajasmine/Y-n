import {
  CHAR_BY_ID,
  type GameOverInfo,
  type VictimDossier,
} from './gameData.ts';
import { CHARACTER_STORIES } from './motives.ts';

export interface NovelChapter {
  id: string;
  kicker: string;
  title: string;
  yearTag?: string;
  paragraphs: string[];
  quote?: string;
  tone: 'amber' | 'decay' | 'eerie' | 'blood' | 'teal';
}

export function buildIntroNovelChapters(victim?: VictimDossier | null): NovelChapter[] {
  const chapters: NovelChapter[] = [
    {
      id: 'intro_1',
      kicker: 'Chương I · Đằng Sau Lớp Vôi Vàng',
      title: 'Cái Đói, Tiếng Đòn Roi Và Những Cánh Cửa Đóng Chặt',
      yearTag: '1978 – 1998',
      tone: 'amber',
      paragraphs: [
        'Người ta hay kể đẹp đẽ về khu tập thể B3 thuở còn mới xây: bốn tầng bê tông vàng vọt, tiếng trẻ đánh vần lẫn tiếng máy khâu chiều muộn. Nhưng ai sống thật sau những bức tường mỏng mười phân đều biết, mùi hôi ẩm của gạch cũ không đáng sợ bằng thứ đang mục rữa sau từng cánh cửa đóng kín.',
        'Ở tầng hai, tiếng bát vỡ và tiếng khóc nghẹn lại sau mỗi bữa cơm thiếu thốn đã thành thứ nhạc nền quen thuộc đến mức không ai buồn gõ cửa. Ở tầng trệt, cuốn sổ nợ lãi cắt cổ ngày một dày, nuốt trọn từng sổ đỏ và lòng tự trọng. Ở tầng ba, những lời đe dọa lúc mất điện biến căn phòng thuê rẻ tiền thành cái bẫy không lối thoát cho những kẻ yếu thế.',
      ],
      quote: '“Ở khu B3, tội ác chưa bao giờ cần giấu kỹ — vì mỗi lần có người kêu cứu, cả hành lang đều vặn nhỏ tivi lại.”',
    },
    {
      id: 'intro_2',
      kicker: 'Chương II · Luật Của Kẻ Mạnh Và Kẻ Im Lặng',
      title: 'Khi Ruột Thịt Cũng Có Giá, Và Kẻ Yếu Cũng Biết Cắn Ngược',
      yearTag: '2001 – 2011',
      tone: 'decay',
      paragraphs: [
        'Người ngoài tưởng rằng người cùng một nhà sẽ không bao giờ vung dao về phía nhau. Họ lầm rồi. Trong cơn quẫn bách của nợ nần, bạo lực và sự lạm quyền, chính hổ dữ cũng ăn thịt con mình — còn bầy cá bé khi bị dồn đến chân tường cũng biết hợp lực nuốt chửng kẻ đầu sỏ.',
        'Có kẻ cướp nhà, trộm tiền trợ cấp, dùng quyền lực làm chủ để cưỡng ép người khác rồi bịt miệng bằng tiền phong bì và những tờ giấy khám "tự ngã". Có người cả đời hiền lành nhưng sau mười lăm năm chịu đòn lại phạm sai lầm không thể quay đầu. Có kẻ ác trọn kiếp, tới lúc nghe tiếng máu nhỏ mới giật mình tỉnh ngộ. Không ai hoàn toàn vô tội — nhưng cũng không ít người thực sự đáng thương.',
      ],
      quote: '“Quỷ dữ không sống trong Phòng 404. Nó ngủ chung giường, ăn chung mâm, và nắm giữ chùm chìa khóa của chính bạn.”',
    },
    {
      id: 'intro_3',
      kicker: 'Chương III · Đêm Cầu Dao Sập Nguồn',
      title: 'Từ Khi Nào Bóng Tối Trở Thành Đồng Phạm',
      yearTag: '2011 – Nay',
      tone: 'eerie',
      paragraphs: [
        'Mùa đông năm 2011, một vụ cháy bùng lên tại Phòng 404 đúng lúc tủ điện tầng ba bị cố tình ngắt sập. Sau đêm đó, một người phụ nữ lặng lẽ biến mất khỏi khu trọ, biên bản bị khép lại trong vội vã, còn những kẻ hưởng lợi vẫn ngày ngày đi qua chiếu nghỉ và mỉm cười chào hàng xóm.',
        'Kể từ đó, oán khí không bốc lên từ hồn ma nào cả — nó đặc quánh từ chính những bí mật bị chôn vùi, từ nỗi nhục chưa được gọi tên, và từ sự hèn nhát tập thể của cả tòa nhà bốn tầng.',
      ],
      quote: '“Đừng chỉ hỏi ai là kẻ cầm dao. Hãy hỏi ai đã khóa cửa, ai đã tắt đèn, và ai đã làm ngơ suốt ngần ấy năm.”',
    },
  ];

  if (victim) {
    const story = CHARACTER_STORIES[victim.charId];
    chapters.push({
      id: 'intro_4',
      kicker: 'Đêm Nay · Bàn Tiệc Của Sự Phán Xét',
      title: `Cánh Cổng Khóa Xích & Cái Chết Của ${victim.name}`,
      yearTag: '23:40 · Mưa Ngâu',
      tone: 'blood',
      paragraphs: [
        `Đúng 23 giờ 40 phút đêm nay, sợi xích sắt ngoài Sảnh Bảo Vệ tự khóa chặt từ bao giờ. Không ai bước ra khỏi khu B3 được nữa. Vài phút sau, người ta phát hiện thi thể ${victim.name} (${victim.fullName}, ${victim.household} · ${victim.apartment}) — kẻ mang nhãn "${story.moralLabel}".`,
        `Hồ sơ ban đầu hé lộ: ${victim.bio} Góc tối bị chôn giấu: ${story.darkSide} Thế nhưng đằng sau vẻ ngoài đó vẫn là nỗi đau khó nói: ${story.tragicSide}`,
        `Dấu vết vật lý sót lại tại hiện trường: ${victim.clueHint}`,
      ],
      quote:
        'Những người còn lại đều mang theo nhiệm vụ mật của riêng mình. Hoàn thành nhiệm vụ để đẩy lùi bóng tối — hoặc để mặc tòa nhà nuốt chửng mọi sự thật.',
    });
  }

  return chapters;
}

export function buildEndingNovelChapters(info: GameOverInfo): NovelChapter[] {
  const culpritCharId = info.solution.suspect.id.replace(/^sus_/, '') as keyof typeof CHAR_BY_ID;
  const culpritDef = CHAR_BY_ID[culpritCharId];
  const culpritStory = CHARACTER_STORIES[culpritCharId];
  const victimDef = CHAR_BY_ID[info.victim.charId];
  const victimStory = CHARACTER_STORIES[info.victim.charId];
  const accompliceId = info.solution.accomplice
    ? (info.solution.accomplice.id.replace(/^sus_/, '') as keyof typeof CHAR_BY_ID)
    : null;
  const accompliceStory = accompliceId ? CHARACTER_STORIES[accompliceId] : null;
  const accompliceDef = accompliceId ? CHAR_BY_ID[accompliceId] : null;

  const civiliansWon = info.winner === 'CIVILIANS';
  const traitorName = info.traitorOwnerName;
  const traitorCharNames = info.traitorCharIds
    .map((id) => CHAR_BY_ID[id]?.name)
    .filter(Boolean)
    .join(', ');

  const culpritLabel = culpritDef
    ? `${info.solution.suspect.name} (${culpritDef.fullName} · ${culpritDef.apartment})`
    : info.solution.suspect.name;
  const sameHousehold = Boolean(
    culpritDef && victimDef && culpritDef.household === victimDef.household
  );
  const accompliceNote =
    info.solution.accomplice && accompliceDef
      ? ` Tiếp tay sau lưng còn có Đồng Phạm ${info.solution.accomplice.name} (${accompliceStory?.moralLabel || ''}) — bằng chứng rằng giữa chốn tăm tối này, kẻ yếu lẫn kẻ ác đều sẵn sàng bắt tay để chôn vùi một con người.`
      : '';

  const chapters: NovelChapter[] = [
    {
      id: 'end_1',
      kicker: sameHousehold ? 'Hồi Kết · Hổ Dữ Trong Nhà' : 'Hồi Kết · Lưới Trời Không Thưa',
      title: info.motive.title,
      yearTag: `${info.solution.room.name}`,
      tone: 'blood',
      paragraphs: [
        `Cơn mưa ngâu dần lặng trên mái bê tông rêu mốc khi tấm màn cuối cùng bị kéo phăng. Người sát hại ${victimDef.name} (${victimStory.moralLabel}) không phải kẻ xa lạ nào từ ngoài ngõ bước vào — đó chính là ${culpritLabel} (${culpritStory?.moralLabel || 'Xám'}).${sameHousehold ? ' Máu rơi xuống ngay giữa những kẻ từng ăn chung một mâm, ngủ chung một mái.' : ''}${accompliceNote}`,
        info.motive.detail,
        culpritStory
          ? `Sau vẻ ngoài của ${culpritDef.name} là vết nhơ khó rửa: ${culpritStory.darkSide} Song nhìn sâu hơn, người ta vẫn chạm vào bi kịch đã đẩy họ tới bờ vực: ${culpritStory.tragicSide}`
          : '',
        `Mọi thứ khép lại trong ${info.solution.room.name}, bằng ${info.solution.weapon.name} (${info.solution.weapon.detail.toLowerCase()}). Không có con ma nào tự tay gây án — thứ đáng sợ nhất ở khu B3 vẫn luôn là bạo lực, sự tham lam, cưỡng ép và ánh mắt làm ngơ của người sống.`,
      ].filter(Boolean),
      quote: `“Dấu vết đêm nay: ${info.victim.clueHint}”`,
    },
  ];

  if (civiliansWon) {
    chapters.push({
      id: 'end_2',
      kicker: 'Vĩ Thanh · Công Lý Muộn Màng',
      title: 'Phơi Bày Sự Thật Không Xóa Được Vết Sẹo',
      yearTag: '05:12 · Hửng Sáng',
      tone: 'teal',
      paragraphs: [
        `${info.accuserName || 'Các cư dân'} đặt tập hồ sơ cuối cùng xuống mặt bàn gỗ ẩm mốc. Khi tên ${info.solution.suspect.name}${info.solution.accomplice ? ` & ${info.solution.accomplice.name}` : ''}, ${info.solution.weapon.name} và ${info.solution.room.name} được xướng lên trước toàn khu, dãy đèn huỳnh quang tầng ba ngừng chập chờn — soi rõ những khuôn mặt tái nhợt vì tội lỗi lẫn ân hận.`,
        traitorName
          ? `Trong góc tối, ${traitorName} (${traitorCharNames}) — người từng chọn đứng về phe bóng tối và che mờ sự thật suốt đêm — chỉ biết im lặng cúi đầu.`
          : `Lần đầu tiên sau nhiều thập kỷ, cư dân khu B3 không còn vặn nhỏ tivi để trốn tránh nữa.`,
        'Sợi xích sắt ngoài Sảnh Bảo Vệ rơi xuống nền gạch ẩm. Một vụ án khép lại, nhưng những vết bầm, khoản nợ và nỗi nhục của cả một thế hệ vẫn sẽ nằm lại mãi trên những bức tường vôi vàng này.',
      ],
      quote: 'Hồ sơ đóng dấu: ĐÃ GỌI ĐÚNG TÊN TỘI ÁC.',
    });
  } else if (info.winner === 'TRAITOR') {
    chapters.push({
      id: 'end_2',
      kicker: 'Vĩ Thanh · Tội Ác Thắng Thế',
      title: 'Cả Khu Lại Chọn Im Lặng Thêm Một Lần Nữa',
      yearTag: '03:03 · Mất Điện Hoàn Toàn',
      tone: 'blood',
      paragraphs: [
        info.reason,
        traitorName
          ? `Suốt đêm dài, ${traitorName} (${traitorCharNames}) đã giữ kín tội ác của ${info.solution.suspect.name}, đổ mực che đi từng mảnh sự thật và lái nghi vấn đi chệch hướng. Khi Oán Khí chạm đỉnh, bóng tối nuốt chửng mọi chứng cứ cuối cùng.`
          : `Từng bước đi sai lầm và sự chậm trễ của những người còn sống đã tiếp tay cho màn đêm phủ kín tòa nhà.`,
        `Cái chết của ${info.victim.name} lại bị xếp chung vào ngăn kéo bụi bặm của năm 2011. Sáng hôm sau, người qua đường vẫn thấy khu B3 bình yên đến rợn người — như thể chưa từng có tiếng kêu cứu nào vang lên sau vách gạch.`,
      ],
      quote: 'Hồ sơ niêm phong: SỰ IM LẶNG CHIẾN THẮNG.',
    });
  } else {
    chapters.push({
      id: 'end_2',
      kicker: 'Vĩ Thanh · Không Ai Thoát Khỏi B3',
      title: 'Trang Cuối Chưa Kịp Lật',
      yearTag: '04:04 · Hành Lang Im Bặt',
      tone: 'eerie',
      paragraphs: [
        info.reason,
        `Mọi nỗi đau, bạo lực và sự dối trá chồng chất quá lâu đã vượt sức chịu đựng của cả tòa nhà. Khi bóng tối tràn ngập cả bốn tầng, bí mật về ${info.solution.suspect.name} và ${info.solution.room.name} lặng lẽ chìm dưới lớp vôi tróc.`,
        'Chỉ còn tiếng nước nhỏ giọt từ đường ống kỹ thuật xuống Kho Hầm, đếm từng phút chờ những con người tiếp theo dám nhìn thẳng vào sự thật.',
      ],
      quote: 'Hồ sơ chưa khép lại: CHỜ NGƯỜI KẾ TIẾP.',
    });
  }

  return chapters;
}
