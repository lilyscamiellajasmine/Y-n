import { CharacterId } from './gameData';

export interface CharacterStoryProfile {
  bio: string;
  secretWhenCulprit: string;
  leverageWhenVictim: string;
}

export const CHARACTER_STORIES: Record<CharacterId, CharacterStoryProfile> = {
  bao_ve: {
    bio: 'Gác cổng khu B3 suốt 18 năm, giữ chùm chìa khóa vạn năng và sổ ra vào mỗi đêm.',
    secretWhenCulprit: 'đang bí mật bán trộm tài sản niêm phong trong kho và từng mở cửa cho kẻ gian năm xưa',
    leverageWhenVictim: 'lưu giữ cuốn sổ ghi giờ ra vào đêm xảy ra vụ bê bối năm ngoái và dọa nộp cho công an',
  },
  tap_hoa: {
    bio: 'Chủ quầy tạp hóa tầng trệt, thuộc làu từng khoản nợ và chuyện riêng tư của cả khu.',
    secretWhenCulprit: 'cho vay nặng lãi ngầm và từng tráo sổ nợ để xiết giấy tờ nhà của người trong khu',
    leverageWhenVictim: 'nắm rõ toàn bộ tin đồn ngoại tình, nợ nần và từng vô tình đọc được bức thư mật chưa kịp hủy',
  },
  ky_su: {
    bio: 'Thợ điện tầng 4 hay thức khuya sửa tủ nguồn, luôn mang theo cặp kính cũ và túi đồ nghề.',
    secretWhenCulprit: 'cố tình đấu tắt đường điện để biển thủ vật tư công trình khiến khu nhà nhiều lần chập cháy',
    leverageWhenVictim: 'kiểm tra nhật ký công tơ và phát hiện dấu vết phá hoại điện đúng giờ có người mất tích',
  },
  sinh_vien_y: {
    bio: 'Sinh viên y năm cuối thuê trọ tầng 3, thường trực đêm và có tủ thuốc riêng khóa kín.',
    secretWhenCulprit: 'đã lấy cắp hóa chất và làm sai lệch hồ sơ xét nghiệm để che giấu lỗi nghiêm trọng của mình',
    leverageWhenVictim: 'nhận ra dấu vết đầu độc bất thường trong mẫu trà còn sót lại và định mang đi giám định',
  },
  ong_bay: {
    bio: 'Chủ nhà cũ giàu có từng quản lý giấy tờ tầng 4, nay đã dọn đi nhưng vẫn còn chìa phụ.',
    secretWhenCulprit: 'đã giả mạo chữ ký để sang tên trái phép căn hộ 404 và bỏ mặc gia đình nạn nhân ra đường',
    leverageWhenVictim: 'giữ bản gốc khế ước nhà đất có chữ ký thật và dọa tố cáo trước ban quản lý phường',
  },
  chu_sau: {
    bio: 'Người giao thư quen thuộc mỗi chiều muộn, nắm rõ ai gửi tiền và thư từ cho ai suốt 10 năm.',
    secretWhenCulprit: 'lén bóc trộm thư tín để tống tiền nhiều cư dân khu tập thể lấy tiền đánh bạc',
    leverageWhenVictim: 'vô tình giữ một lá thư bị gửi trả lại, bên trong ghi rõ danh tính kẻ đã gây tai họa năm xưa',
  },
  co_giao: {
    bio: 'Cô giáo tiểu học sống lặng lẽ cạnh cầu thang, luôn giữ một cuốn nhật ký bìa vải cũ.',
    secretWhenCulprit: 'không thể tha thứ cho kẻ đã phá nát cuộc đời em gái mình mà vẫn thoát tội nhờ tiền bạc',
    leverageWhenVictim: 'phát hiện mối quan hệ vụng trộm sau lưng gia đình của hung thủ và yêu cầu chấm dứt',
  },
  ba_dong: {
    bio: 'Bà xem bói bí ẩn ở góc sân thượng, hay thắp hương đêm khuya và lắng nghe lời thú tội.',
    secretWhenCulprit: 'dùng chuyện tâm linh để thao túng, moi tiền và khiến nhiều người trong khu trở mặt hại nhau',
    leverageWhenVictim: 'nhiều lần nói trúng bí mật đen tối nhất mà hung thủ chôn giấu, dọa phơi bày trước cả xóm',
  },
  hoa_si: {
    bio: 'Họa sĩ trầm lặng sống ở căn góc tầng 4, chuyên vẽ chân dung người cũ bằng sơn dầu sẫm màu.',
    secretWhenCulprit: 'bị cuồng si và từng lén vẽ lại cảnh phạm tội, sợ bức tranh bị phát hiện nên muốn xóa sạch dấu vết',
    leverageWhenVictim: 'nhìn thấy bức phác thảo đầy máu ẩn sau tấm vải bạt trong phòng họa sĩ và hỏi thẳng sự thật',
  },
  nha_bao: {
    bio: 'Nữ phóng viên trẻ chuyển tới thuê phòng 302 để lật lại vụ hỏa hoạn chưa rõ nguyên nhân.',
    secretWhenCulprit: 'sẵn sàng dùng mọi thủ đoạn để chôn vùi bài báo cũ có liên quan tới danh tiếng người thân mình',
    leverageWhenVictim: 'đã thu thập đủ nhân chứng cho bài phóng sự điều tra sẽ đăng ngay sáng hôm sau',
  },
  bac_si: {
    bio: 'Vị bác sĩ về hưu ít nói ở dãy trong, luôn giữ kín bệnh án cũ của những hộ dân lâu năm.',
    secretWhenCulprit: 'từng ký giả giấy chứng tử để che giấu một sai sót y khoa nghiêm trọng nhằm giữ danh dự',
    leverageWhenVictim: 'tình cờ xem lại bệnh án gốc cất trong nhà kho và nhận ra chữ ký của bác sĩ không khớp',
  },
  tho_may: {
    bio: 'Thợ may khéo tay tầng 2, hay nghe chuyện trong lúc đo đồ cho vợ chồng các hộ gia đình.',
    secretWhenCulprit: 'ghen tuông mù quáng vì bị phụ bạc và phát hiện kẻ phản bội định cao chạy xa bay',
    leverageWhenVictim: 'nhận may chiếc áo có vết sơn và cúc bị đứt đúng đêm xảy ra xô xát ở tầng 4',
  },
};

/**
 * Curated specific pairwise motives (culpritId -> victimId) for extra dramatic Vietnamese drama.
 */
const PAIR_MOTIVES: Partial<Record<string, { title: string; detail: string; clueHint: string }>> = {
  'bao_ve->ong_bay': {
    title: 'Diệt khẩu vì tiền chia chác cũ',
    detail: 'Ông Bảy Đạt từng thuê Bác Bảo Vệ lén mở cửa kho đánh tráo đồ quý nhưng lại quỵt tiền và dọa đổ hết tội lên đầu ông. Khi nghe tin Ông Bảy quay lại đòi giấy nợ, Bác Bảo Vệ ra tay bịt miệng.',
    clueHint: 'Cạnh hiện trường rơi một mẫu biên lai chia tiền bị xé làm đôi.',
  },
  'ong_bay->bao_ve': {
    title: 'Cuốn sổ gác cổng tố giác',
    detail: 'Bác Bảo Vệ vô tình giữ cuốn sổ ghi đúng giờ Ông Bảy Đạt lẻn vào khu tập thể đêm vụ cháy cũ. Lo sợ mất trắng quyền lợi nhà đất, Ông Bảy quyết định ra tay trước.',
    clueHint: 'Một trang sổ trực đêm có dấu mực nhòe đã bị xé mất.',
  },
  'tap_hoa->tho_may': {
    title: 'Ghen tuông và món nợ vỡ lở',
    detail: 'Cô Oanh Thợ May không chỉ xen vào chuyện vợ chồng Bà Tư Hoa mà còn bóc mẽ sổ nợ lãi cao của bà giữa chợ. Bị dồn vào đường cùng cả tình lẫn tiền, Bà Tư Hoa đã ra tay.',
    clueHint: 'Mẩu vải áo quen thuộc vướng gần nơi xảy ra án mạng.',
  },
  'tho_may->tap_hoa': {
    title: 'Mối tình vụng trộm bị đe dọa',
    detail: 'Bà Tư Hoa nắm được chuyện riêng của Cô Oanh Thợ May và liên tục tống tiền mỗi tháng. Sau một trận cãi vã kịch liệt trong đêm mất điện, Cô Oanh quyết định chấm dứt sự ép bức.',
    clueHint: 'Một chiếc cúc áo màu sẫm lăn dưới chân tường.',
  },
  'co_giao->ong_bay': {
    title: 'Rửa hận cho căn hộ gia đình',
    detail: 'Ông Bảy Đạt từng dùng thủ đoạn giả mạo giấy sang tên khiến gia đình Cô Hạnh mất sạch chỗ ở và rơi vào khốn cùng. Biết ông quay lại khu B3 đêm nay, cô không còn kiềm chế được nữa.',
    clueHint: 'Nạn nhân vẫn nắm chặt một góc tờ khế ước đã ố vàng.',
  },
  'ong_bay->co_giao': {
    title: 'Chặn đứng nhân chứng giấy tờ thật',
    detail: 'Cô Hạnh tìm thấy bản gốc giấy tờ nhà do cha mình để lại và chuẩn bị mang ra phường tố cáo Ông Bảy Đạt. Sợ vướng vòng lao lý, Ông Bảy lập kế hoạch diệt khẩu trong đêm.',
    clueHint: 'Túi vải đựng giáo án của nạn nhân bị lục tung.',
  },
  'nha_bao->bac_si': {
    title: 'Che đậy sai lầm của gia đình',
    detail: 'Bác sĩ Tùng bất ngờ tìm ra bằng chứng cho thấy người nhà Chị Vy từng liên đới vụ hỏa hoạn cũ. Muốn bảo vệ danh dự và bài báo sắp đăng, Chị Vy đã im lặng ra tay.',
    clueHint: 'Một cuộn phim ảnh chưa tráng bị rạch hỏng.',
  },
  'bac_si->nha_bao': {
    title: 'Hồ sơ bệnh án bị lật lại',
    detail: 'Chị Vy Nhà Báo đã xin được bản sao bệnh án gốc chứng minh Bác sĩ Tùng từng ký giả giấy tờ để che giấu lỗi chuyên môn. Để giữ vỏ bọc cả đời, ông chọn cách khiến cô im lặng mãi mãi.',
    clueHint: 'Vài dòng ghi chép phóng sự bị gạch chéo vội bằng bút đỏ.',
  },
  'hoa_si->chu_sau': {
    title: 'Bức thư tống tiền bí mật',
    detail: 'Chú Sáu Giao Thư lén mở thư tình cũ của Anh Khải và dọa gửi cho gia đình lẫn ban quản lý nếu không chịu chi tiền. Bị dồn ép suốt nhiều tháng, Anh Khải ra tay trong cơn hoảng loạn.',
    clueHint: 'Phong bì thư rách nát mang dấu bưu điện nhòe nước.',
  },
  'chu_sau->hoa_si': {
    title: 'Bức tranh tố cáo kẻ đánh tráo thư',
    detail: 'Từ cửa sổ tầng 4, Anh Khải từng thấy Chú Sáu lấy trộm thư và vẽ lại toàn bộ gương mặt hắn. Khi biết bức tranh chuẩn bị lộ ra ngoài, Chú Sáu đã lẻn vào khu nhà để diệt khẩu.',
    clueHint: 'Một mẩu khung tranh gỗ gãy có vết sơn dầu chưa khô.',
  },
  'sinh_vien_y->bac_si': {
    title: 'Tranh giành sự thật phòng thí nghiệm',
    detail: 'Bác sĩ Tùng phát hiện Sinh Viên Y tráo mẫu thuốc thử trong kho và định báo lên trường đuổi học. Sợ tương lai sụp đổ chỉ sau một đêm, cô đã ra tay trước.',
    clueHint: 'Mùi cồn sát trùng thoang thoảng quanh tay nắm cửa.',
  },
  'ky_su->nha_bao': {
    title: 'Nhật ký điện đêm vụ cháy',
    detail: 'Chị Vy Nhà Báo đối chiếu hóa đơn điện lực và phát hiện chính Kỹ Sư Trẻ đã cắt cầu dao ngay trước khi đám cháy bùng lên. Bị hẹn gặp riêng chất vấn, cậu ta đã ra tay bịt miệng.',
    clueHint: 'Đoạn băng dính cách điện màu đen dán dở gần lối đi.',
  },
  'ba_dong->tap_hoa': {
    title: 'Màn lừa đảo tâm linh bị vạch trần',
    detail: 'Bà Tư Hoa nhận ra Bà Thanh Xem Bói chỉ dựng chuyện ma ám để gom tiền cúng của cả khu tập thể và dọa nói hết cho hàng xóm. Để giữ quyền lực ngầm trong khu B3, Bà Thanh đã ra tay.',
    clueHint: 'Ba nén hương tắt dở vương cạnh bậc cửa.',
  },
};

export interface GeneratedMotive {
  title: string;
  detail: string;
  clueHint: string;
}

export function generateMurderMotive(
  culpritId: CharacterId,
  victimId: CharacterId,
  culpritName: string,
  victimName: string,
  weaponName: string,
  roomName: string
): GeneratedMotive {
  const exactKey = `${culpritId}->${victimId}`;
  const exact = PAIR_MOTIVES[exactKey];
  if (exact) {
    return exact;
  }

  const cStory = CHARACTER_STORIES[culpritId];
  const vStory = CHARACTER_STORIES[victimId];

  // Deterministic variation by char ids so every pair feels unique and natural
  const hash = (culpritId.length * 17 + victimId.length * 31) % 3;

  if (hash === 0) {
    return {
      title: 'Diệt khẩu để chôn vùi bí mật',
      detail: `${victimName} ${vStory.leverageWhenVictim}. Biết rõ ${culpritName} ${cStory.secretWhenCulprit}, nạn nhân đã hẹn gặp riêng tại ${roomName} để đối chất. Không còn đường lui, ${culpritName} đã dùng ${weaponName} ra tay diệt khẩu.`,
      clueHint: 'Trên nền đất còn hằn dấu giằng co vội vã và một mảnh giấy ghi giờ hẹn bị vò nát.',
    };
  }
  if (hash === 1) {
    return {
      title: 'Trả đũa vì bị phản bội lâu ngày',
      detail: `Ân oán giữa ${culpritName} và ${victimName} âm ỉ từ nhiều tháng trước vì ${culpritName} ${cStory.secretWhenCulprit}, trong khi ${victimName} lại ${vStory.leverageWhenVictim}. Đêm nay tại ${roomName}, cơn uất ức tích tụ bùng phát khiến ${culpritName} cầm ${weaponName} kết thúc mọi chuyện.`,
      clueHint: 'Ai đó đã cố lau sạch dấu vết quanh vị trí xảy ra án mạng nhưng vẫn sót một vết ố lạ.',
    };
  }
  return {
    title: 'Đe dọa và tống tiền không thành',
    detail: `Nắm được việc ${culpritName} ${cStory.secretWhenCulprit}, ${victimName} đã nhiều lần gây sức ép. Lo sợ chuyện vỡ lở làm mất sạch danh dự ở khu tập thể B3, ${culpritName} đã dụ ${victimName} tới ${roomName} rồi dùng ${weaponName} giải quyết triệt để.`,
    clueHint: 'Một chiếc phong bì trống không mang tên người nhận rơi khuất sau góc tối.',
  };
}
