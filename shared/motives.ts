import { type CharacterId } from './gameData.ts';

export type MoralArchetype =
  | 'GREY'
  | 'GOOD_ERRED'
  | 'EVIL_AWAKENED'
  | 'PURE_GOOD'
  | 'PURE_EVIL';

export interface CharacterStoryProfile {
  moralArchetype: MoralArchetype;
  moralLabel: string;
  bio: string;
  darkSide: string;
  tragicSide: string;
  secretWhenCulprit: string;
  leverageWhenVictim: string;
}

export const CHARACTER_STORIES: Record<CharacterId, CharacterStoryProfile> = {
  bao_ve: {
    moralArchetype: 'GREY',
    moralLabel: 'Xám · Đáng trách lẫn đáng thương',
    bio: 'Chủ hộ Căn 201 (Tầng 2), chồng Cô Oanh Thợ May. Gác cổng khu B3 suốt 18 năm, tay cầm chùm chìa khóa mở mọi cánh cửa khép kín.',
    darkSide:
      'Thường xuyên trút cơn giận nghèo túng bằng bạo lực lên vợ sau cánh cửa P.201 và từng mở khóa Kho Hầm cho đám tay chân Ông Bảy tuồn đồ ăn cắp.',
    tragicSide:
      'Từng mất đứa con đầu vì không đủ tiền viện phí, cả đời bị chủ nhà khinh rẻ như chó giữ cổng nên mắc kẹt giữa mặc cảm và cơn điên của kẻ bất lực.',
    secretWhenCulprit:
      'sợ vợ và cả khu vạch trần thói bạo hành lẫn việc ông tiếp tay cất giấu hàng trộm trong Nhà Kho Hầm',
    leverageWhenVictim:
      'giữ cuốn sổ trực đêm ghi rõ kẻ nào đã kéo một người phụ nữ vào phòng kín và ai ra vào Kho Hầm lúc 23:40',
  },
  tho_may: {
    moralArchetype: 'GOOD_ERRED',
    moralLabel: 'Thuần thiện lầm lỗi',
    bio: 'Vợ Bác Bảo Vệ, sống tại Căn 201 (Tầng 2). Làm nghề may vá cả ngày lẫn đêm, luôn lặng lẽ vá áo miễn phí cho mấy đứa trẻ trong ngõ.',
    darkSide:
      'Mười lăm năm chịu đòn và im lặng trước tội ác của chồng khiến lòng bà dần chai cứng — khi bị dồn vào góc tường, bàn tay hiền lành ấy cũng cầm nổi hung khí.',
    tragicSide:
      'Lúc nào cũng giấu vết bầm dưới tay áo dài tay, van xin hàng xóm đừng báo công an chỉ vì sợ mất đi mái nhà cuối cùng.',
    secretWhenCulprit:
      'mệt mỏi tới cùng cực vì cảnh bạo lực gia đình và món nợ siết nhà đè lên vai, chỉ muốn một đêm được thở mà không còn tiếng quát tháo',
    leverageWhenVictim:
      'vô tình nhận vá chiếc áo dính vết rách giằng co, bụi vôi và máu khô đúng đêm có tiếng kêu cứu bị lấp sau tiếng tivi',
  },
  co_giao: {
    moralArchetype: 'GOOD_ERRED',
    moralLabel: 'Thuần thiện lầm lỗi',
    bio: 'Chủ hộ Căn 202 (Tầng 2), chị họ Chị Vy Nhà Báo và vợ cũ Chú Sáu. Từng là giáo viên mẫu mực dạy chữ cho cả xóm nghèo.',
    darkSide:
      'Bị đẩy đến tuyệt vọng sau khi mất nhà 404 và bị chồng cũ bạo hành, cô chấp nhận giữ kín sự thật bẩn thỉu để đổi lấy đòn trả đũa cay nghiệt.',
    tragicSide:
      'Chịu cảnh ly hôn vẫn không thoát được kẻ ăn bám cùng mái nhà, từng cầu xin cả khu làm chứng nhưng ai cũng quay lưng đóng cửa.',
    secretWhenCulprit:
      'ôm mối hận kéo dài suốt nhiều năm bị cướp mất căn hộ 404 lẫn bị chà đạp danh dự giữa chính người nhà mình',
    leverageWhenVictim:
      'giữ bản sao khế ước gốc và cuốn nhật ký ghi lại toàn bộ những lần bị đe dọa, bạo hành trong Căn 202',
  },
  chu_sau: {
    moralArchetype: 'PURE_EVIL',
    moralLabel: 'Thuần ác · Không hối hận',
    bio: 'Chồng cũ Cô Hạnh, vẫn lì lợm bám lại Căn 202 (Tầng 2). Làm nghề giao thư suốt 10 năm, nắm hết thư từ, tiền trợ cấp và góc tối của từng hộ.',
    darkSide:
      'Bạo hành vợ cũ, đánh cắp tiền gửi thư của người già, còn từng lén rình rập và tống tiền những người phụ nữ thuê trọ sống một mình bằng những lá thư nặc danh.',
    tragicSide:
      'Không còn chút lương tri nào để biện minh; sự thảm hại của hắn chỉ đến từ chính lòng tham và sự đê hèn không đáy.',
    secretWhenCulprit:
      'cần bịt miệng kẻ nắm được bằng chứng hắn cướp tiền trợ cấp, đánh đập vợ cũ và tống tiền cư dân tầng trên',
    leverageWhenVictim:
      'giữ một phong bì thư chưa gửi có đủ chữ ký và dấu vết tố giác mạng lưới cướp bóc, cưỡng ép trong khu B3',
  },
  bac_si: {
    moralArchetype: 'GREY',
    moralLabel: 'Xám · Đáng trách lẫn đáng thương',
    bio: 'Cựu trưởng Phòng Y Tế cũ (Tầng 2), cậu ruột của Sinh Viên Y. Người cả khu từng kính nể như lương y sau dịch bệnh.',
    darkSide:
      'Nhận phong bì để ký giấy khám "tự ngã" che giấu các vụ bạo hành gia đình, cưỡng bức trong khu trọ và bôi xóa bệnh án sai sót chết người.',
    tragicSide:
      'Từng bị đe dọa sẽ cắt sạch tiền thuốc cứu người thân nếu dám khai thật — từ kẻ hèn nhát nhất thời biến thành đồng lõa lâu năm.',
    secretWhenCulprit:
      'sợ tập hồ sơ y khoa bị lật lại sẽ vạch trần những lần ông ký giả giấy chứng thương để bao che cho kẻ có tiền',
    leverageWhenVictim:
      'cuối cùng cũng mở tủ sắt định giao nộp bản khám gốc phơi bày các vết thương bị ém nhẹm ở khu B3',
  },
  sinh_vien_y: {
    moralArchetype: 'PURE_GOOD',
    moralLabel: 'Thuần thiện · Giữ trọn lương tâm',
    bio: 'Cháu gái Bác sĩ Tùng, ở ghép trong Phòng Y Tế cũ (Tầng 2). Người hiếm hoi trong tòa nhà vẫn tin rằng im lặng cũng là một tội ác.',
    darkSide:
      'Gần như không có bóng tối riêng; khuyết điểm duy nhất của cô là quá ngây thơ khi tưởng rằng chỉ cần có bằng chứng là người lớn sẽ chịu sửa sai.',
    tragicSide:
      'Luôn bị chính cậu ruột mắng mỏ và cả khu xa lánh chỉ vì không chịu làm ngơ trước vết bầm của phụ nữ tầng dưới.',
    secretWhenCulprit:
      'nếu buộc phải ra tay, đó chỉ là khoảnh khắc hoảng loạn tự vệ hoặc đẩy ngã kẻ đang tìm cách hủy hoại nạn nhân yếu thế',
    leverageWhenVictim:
      'lén giữ mẫu nước tiểu, thuốc an thần lạ và biên bản ghi nhận vết xâm hại chưa bị bác ruột kịp tiêu hủy',
  },
  tap_hoa: {
    moralArchetype: 'EVIL_AWAKENED',
    moralLabel: 'Thuần ác tỉnh ngộ',
    bio: 'Chủ Quầy Tạp Hóa P.102 (Tầng 1), em họ Ông Bảy Đạt. Cả đời ngồi sau song sắt quầy hàng ghi sổ nợ cắt cổ của xóm nghèo.',
    darkSide:
      'Cho vay nặng lãi, ép người ta gán cả sổ đỏ lẫn thân phận, từng cười khẩy khi người vay bị đánh đập ngay trước cửa tiệm.',
    tragicSide:
      'Tới khi tận mắt chứng kiến một cái chết thật ngay trong tòa nhà, bà mới run rẩy nhận ra đồng tiền mình tích cóp đều thấm máu hàng xóm — nhưng tỉnh ngộ đã quá muộn.',
    secretWhenCulprit:
      'hoảng sợ vì sổ nợ thật bị lộ sẽ khiến cả xóm nổi điên quay sang xâu xé, bà vẫn lầm lũi chọn cách dập tắt tiếng nói cuối cùng',
    leverageWhenVictim:
      'nửa đêm định đem đốt hết sổ nợ cũ và tố cáo chính anh họ Ông Bảy Đạt vì không muốn chết cùng đống tội lỗi ấy',
  },
  ong_bay: {
    moralArchetype: 'PURE_EVIL',
    moralLabel: 'Thuần ác · Không hối hận',
    bio: 'Anh họ Bà Tư Hoa, cựu chủ căn hộ 404 (Tầng 3). Kẻ đứng sau mọi thương vụ đen tối, cướp nhà và bắt nạt kẻ yếu trong khu B3.',
    darkSide:
      'Làm giả giấy tờ chiếm đoạt căn hộ 404, móc nối trộm cướp cất hàng dưới Kho Hầm, và từng lợi dụng quyền làm chủ nhà để cưỡng ép, xâm hại người thuê trọ khốn khó rồi đe dọa bịt miệng.',
    tragicSide:
      'Sống sung túc trên nỗi nhục và máu của cả khu, vẫn tin mình là "ông lớn" có thể mua đứt mọi nhân chứng bằng tiền và nỗi sợ.',
    secretWhenCulprit:
      'coi mạng người nghèo chẳng bằng tờ giấy nợ; hễ ai dám chạm tới bí mật 404 hay tội cưỡng ép năm xưa đều phải biến mất',
    leverageWhenVictim:
      'đột ngột trở về đòi chia chác và uy hiếp những kẻ từng bị hắn nắm thóp — cuối cùng chính đám "cá bé" lại liên thủ nuốt chửng hắn',
  },
  ba_dong: {
    moralArchetype: 'GREY',
    moralLabel: 'Xám · Đáng trách lẫn đáng thương',
    bio: 'Mẹ ruột Kỹ Sư Trẻ (Khoa), sống cạnh am miếu trên Sân Thượng (Tầng mái). Hay đón những người khốn khổ lên thắp nhang khóc lóc.',
    darkSide:
      'Dùng nỗi sợ ma quỷ để moi tiền lễ và kích động hàng xóm nghi kỵ lẫn nhau, thậm chí phán bừa để che cho đứa con trai phạm tội.',
    tragicSide:
      'Một đời góa bụa bám víu vào đứa con duy nhất, vừa thương con tới mù quáng vừa run sợ nghiệp báo đang rình rập mái nhà mình.',
    secretWhenCulprit:
      'sẵn sàng dìm chết bất kỳ ai dám đụng tới tương lai của con trai mình, dù đó là người hàng xóm từng quỳ trước am miếu',
    leverageWhenVictim:
      'giữa cơn lên đồng lại lỡ miệng buột ra đúng tên kẻ gây án, tội cưỡng ép cũ và căn phòng từng tắt đèn năm 2011',
  },
  ky_su: {
    moralArchetype: 'GREY',
    moralLabel: 'Xám · Đáng trách lẫn đáng thương',
    bio: 'Con trai ruột Bà Thanh, thợ điện phụ trách tủ nguồn tầng 3 và bạn thân Họa Sĩ Khải.',
    darkSide:
      'Từng ăn cắp dây đồng công trình đem bán trả nợ, và chính tay anh ta đã ngắt cầu dao tầng 3 đêm vụ án cũ để che dấu vết cho kẻ trả tiền.',
    tragicSide:
      'Mắc kẹt giữa món nợ cờ bạc, nỗi sợ mẹ già suy sụp và tiếng khóc ám ảnh phát ra từ Hành Lang Tối mỗi khi mưa về.',
    secretWhenCulprit:
      'sợ nhật ký mất điện phơi bày việc anh cố tình tạo bóng tối để vụ cướp và cưỡng bức đêm xưa trót lọt',
    leverageWhenVictim:
      'giữ nhật ký đo điện áp gốc ghi đúng phút cầu dao bị kéo sập, sẵn sàng lật mặt cả những kẻ từng trả tiền cho anh im miệng',
  },
  hoa_si: {
    moralArchetype: 'GOOD_ERRED',
    moralLabel: 'Thuần thiện lầm lỗi',
    bio: 'Sống ở Xưởng Vẽ 302 (Tầng 3), bạn đại học Kỹ Sư Khoa. Chuyên vẽ chân dung sơn dầu những khuôn mặt lặng lẽ trong khu B3.',
    darkSide:
      'Đêm thấy một nạn nhân bị kéo ngang hành lang và bị đánh đến chảy máu, anh lại sợ bị vạ lây nên chốt cửa vẽ lại cảnh đó trong bóng tối thay vì chạy ra cứu.',
    tragicSide:
      'Mắc bệnh ám ảnh tội lỗi nặng tới mức không ngủ được; từng nét cọ đỏ trên khung vải đều là lời tự kết án lương tâm hèn nhát của chính mình.',
    secretWhenCulprit:
      'nỗi sợ bức tranh tố giác tội ác bị phát hiện kéo theo sự sụp đổ của cả cuộc đời khiến anh hóa quẫn trí và ra tay bịt miệng',
    leverageWhenVictim:
      'cuối cùng cũng gom hết can đảm treo bức phác thảo đầy máu đỏ lên giữa xưởng vẽ để ép cả khu nhìn thẳng vào tội ác',
  },
  nha_bao: {
    moralArchetype: 'GOOD_ERRED',
    moralLabel: 'Thuần thiện lầm lỗi',
    bio: 'Em họ Cô Hạnh (Căn 202), thuê vách cạnh Xưởng Vẽ 302 (Tầng 3) để lật lại toàn bộ bê bối và vụ cháy cũ của khu B3.',
    darkSide:
      'Vì tham bài phóng sự để đời, cô từng tự ý đăng chi tiết khiến một nạn nhân bị bạo hành/cưỡng ép bị lộ danh tính và phải sống trong nhục nhã.',
    tragicSide:
      'Thực tâm căm ghét cái ác và bất công xã hội, nhưng đôi khi dùng chính nỗi đau của kẻ yếu làm bậc thang cho lý tưởng của mình.',
    secretWhenCulprit:
      'hoảng loạn khi phát hiện kẻ sắp vạch trần bài báo sai lệch của mình sẽ hủy hoại cả sự nghiệp lẫn gia đình chị họ Cô Hạnh',
    leverageWhenVictim:
      'vừa hoàn tất tập phóng sự điều tra phơi bày cả đường dây cướp bóc, bạo hành lẫn những cái tên bao che trong khu B3',
  },
  thay_cung: {
    moralArchetype: 'EVIL_AWAKENED',
    moralLabel: 'Thuần ác tỉnh ngộ',
    bio: 'Người trông Phòng Thờ Tập Thể (Tầng 4), bác ruột Cô Lan Anh Kế Toán. Giữ hòm tro cũ và những cái tên bị gạch xóa khỏi sổ cúng.',
    darkSide:
      'Nhiều năm giả thần giả quỷ, dựng chuyện ma quái để hù dọa các hộ yếu thế bán rẻ phòng tầng 4 cho mình với giá bèo.',
    tragicSide:
      'Tuổi xế chiều mắc bệnh nặng, đêm nào cũng nghe tiếng gõ trên vách gỗ nên quỳ sụp thú tội — nhưng sự tỉnh ngộ không xóa nổi những đời người ông từng cướp mất.',
    secretWhenCulprit:
      'một phút yếu lòng sợ bản án pháp luật ập xuống cuối đời khiến bàn tay vừa cầm chuỗi hạt lại vấy thêm tội ác mới',
    leverageWhenVictim:
      'định đem giao sổ lễ cúng có ghi rõ những cái tên "chết bất thường" và việc cướp đoạt phòng tầng 4 cho công an',
  },
  ke_toan: {
    moralArchetype: 'GREY',
    moralLabel: 'Xám · Đáng trách lẫn đáng thương',
    bio: 'Cháu gái Ông Mười Lành, sống ở Gác Mái Cổ (Tầng 4). Cựu thủ quỹ giữ sổ thu chi sửa chữa tháp nước và hành lang khu B3.',
    darkSide:
      'Âm thầm rút ruột quỹ bảo trì của cả khu suốt nhiều năm khiến hệ thống điện nước mục nát, đẩy mạng sống cư dân vào hiểm nguy.',
    tragicSide:
      'Bị gã sếp cũ quấy rối ép buộc, về nhà lại gánh món nợ lớn của gia đình — trộm tiền chung rồi tự thuyết phục mình rằng "rồi sẽ hoàn lại".',
    secretWhenCulprit:
      'không thể để ai công khai hóa đơn khống trùng khớp với đêm vụ cháy và các khoản chi bịt miệng',
    leverageWhenVictim:
      'nắm trọn bảng sao kê chỉ ra kẻ nào trong tòa nhà nhận tiền bẩn và ai đang bòn rút từng đồng mồ hôi của cư dân',
  },
  tho_ong_nuoc: {
    moralArchetype: 'GREY',
    moralLabel: 'Xám · Đáng trách lẫn đáng thương',
    bio: 'Thợ sửa chữa tại Buồng Bể Nước (Tầng 4), chồng cũ Chị Nguyệt. Thuộc nằm lòng mọi đường ống thông tầng nối thẳng xuống Kho Hầm.',
    darkSide:
      'Tính khí ghen tuông bệnh hoạn, từng theo dõi, đe dọa vợ cũ ở Ban Công Sau và giấu hàng ăn cắp trong khoang bể nước trên cao.',
    tragicSide:
      'Bàn tay đầy vết dầu và sẹo bỏng nhưng suốt nhiều năm vẫn lén trả tiền thuốc cho một đứa trẻ mồ côi đầu ngõ mà không nói với ai.',
    secretWhenCulprit:
      'cơn ghen độc chiếm lẫn nỗi sợ lộ kho đồ ăn cắp dưới bể nước đã đẩy ông qua lằn ranh cuối cùng',
    leverageWhenVictim:
      'tìm thấy dấu máu và mảnh vải rách mắc sâu trong ống dẫn chạy từ tầng trên xuống thẳng Kho Hầm',
  },
  ca_si: {
    moralArchetype: 'PURE_GOOD',
    moralLabel: 'Thuần thiện · Bị xã hội phán xét',
    bio: 'Khách thuê góc Ban Công Phía Sau (Tầng 4), vợ cũ Chú Tư Bình. Đi hát phòng trà về khuya, thường bị hàng xóm xì xào là "gái hư".',
    darkSide:
      'Không có tội ác nào; chỉ từng nói dối về xuất thân nghèo hèn để không bị lũ đàn ông trong tòa nhà coi thường và xâm phạm.',
    tragicSide:
      'Từng bị người có thế lực trong khu ép buộc trên ban công sau lúc mất điện và bị chính chồng cũ đổ lỗi — nhưng vẫn là người duy nhất lén để phần cơm nóng trước cửa mấy cụ già cô đơn.',
    secretWhenCulprit:
      'chỉ ra tay khi không còn bất kỳ ai bảo vệ mình trước sự cưỡng ép và sỉ nhục dồn dập suốt đêm mưa',
    leverageWhenVictim:
      'đứng ngoài ban công lúc rạng sáng và nhìn thấy rõ ai đã ra tay, ai đã khóa chốt cửa để mặc người ta kêu cứu',
  },
};

const PAIR_MOTIVES: Partial<Record<string, { title: string; detail: string; clueHint: string }>> = {
  // === SAME-HOUSEHOLD BETRAYALS ("Hổ dữ ăn thịt con" / Bạo lực gia đình / Cháu hại bác) ===
  'bao_ve->tho_may': {
    title: 'Bạo lực sau cánh cửa Căn 201',
    detail:
      'Mười lăm năm qua Cô Oanh sống trong đòn roi và nỗi nhục nhã ngay trong Căn 201. Tối nay khi bà gom đủ bằng chứng tố giác việc chồng tiếp tay đám trộm cướp Kho Hầm và đánh đập mình, "người trụ cột" ấy đã chọn cách dập tắt tiếng kêu cứu vĩnh viễn.',
    clueHint: 'Cổ tay nạn nhân có vết bầm cũ chồng lên vết thương mới và chiếc cúc áo nhà 201 bị giật tung.',
  },
  'tho_may->bao_ve': {
    title: 'Sợi chỉ đứt giữa mười lăm năm chịu đòn',
    detail:
      'Không ai trong khu B3 chịu gọi công an mỗi khi tiếng bát vỡ và tiếng khóc vang ra từ Căn 201. Đêm nay khi Bác Bảo Vệ vừa định vung tay như mọi lần và dọa đuổi vợ ra đường, sự nhẫn nhịn hiền lành của Cô Oanh đã gãy vụn.',
    clueHint: 'Một ống chỉ tối màu vướng cạnh vết máu khô; mặt bàn vẫn sót tờ giấy khám thương nhàu nát.',
  },
  'chu_sau->co_giao': {
    title: 'Kẻ ăn bám và cơn điên bạo hành trong Căn 202',
    detail:
      'Ly hôn rồi nhưng Chú Sáu vẫn lì lợm bám lại Căn 202 để bóc lột tiền lương và cướp thư trợ cấp hàng xóm. Khi Cô Hạnh khóa cửa đòi tố cáo cả thói bạo hành lẫn việc hắn tống tiền phụ nữ thuê trọ, hắn đã ra tay tàn độc với chính vợ cũ.',
    clueHint: 'Phong bì thư rách nát mang dấu bưu điện dính vết bùn và một chiếc chìa khóa dự phòng cong vênh.',
  },
  'co_giao->chu_sau': {
    title: 'Bàn tay người thầy vùng dậy trong tuyệt vọng',
    detail:
      'Cả khu B3 đều từng nghe Chú Sáu chửi bới, đánh đập vợ cũ nhưng đều vặn nhỏ tivi làm ngơ. Bị dồn tới đường cùng khi hắn cướp nốt số tiền dưỡng già và dọa tung tin bôi nhọ danh dự mình, Cô Hạnh đã phạm sai lầm không thể quay đầu.',
    clueHint: 'Mẩu giáo án cũ bị xé dở nằm cạnh phong thư tống tiền đã nhòe nước mưa.',
  },
  'bac_si->sinh_vien_y': {
    title: 'Hổ dữ ăn thịt con trong Phòng Y Tế',
    detail:
      'Lê Thu Trang phát hiện cậu ruột mình — người cô tôn kính nhất — đã nhiều năm ký giả giấy "tự ngã" che giấu các vụ bạo hành và cưỡng bức để nhận phong bì bẩn. Cô thề sẽ giao toàn bộ hồ sơ gốc sáng mai; để bảo toàn ghế danh dự, ông đã ra tay với chính cháu gái ruột.',
    clueHint: 'Ngăn kéo tủ sắt mở toang, sót lại mảnh giấy khám thương bị gạch xóa vội vàng bằng bút đỏ.',
  },
  'sinh_vien_y->bac_si': {
    title: 'Giọt nước tràn ly của lương tâm sạch',
    detail:
      'Khi Bác sĩ Tùng cố giật lấy mẫu nước thuốc và định hủy chứng cứ một vụ cưỡng ép xảy ra ở tầng trên, Trang đã giằng co trong tuyệt vọng. Người thuần thiện nhất khu B3 không ngờ sự căm phẫn lại biến mình thành kẻ mang tội.',
    clueHint: 'Mảnh nhãn lọ thuốc bị xé vụn rơi cạnh tủ y tế còn vương mùi cồn sát trùng.',
  },
  'ong_bay->tap_hoa': {
    title: 'Rắn cắn nhau khi sổ nợ máu sắp cháy',
    detail:
      'Em họ Bà Tư Hoa bỗng dưng tỉnh ngộ trước những đời người tan nát vì lãi cắt cổ, đòi giao cả sổ nợ lẫn tội cướp nhà 404 và cưỡng ép người thuê cho công an. Ông Bảy Đạt không chấp nhận sự hối hận muộn màng đó — hắn thẳng tay dẹp bỏ chính ruột thịt của mình.',
    clueHint: 'Mảnh tro giấy sổ nợ chưa cháy hết rơi vương trên nền cùng dấu giày nặng đè qua.',
  },
  'tap_hoa->ong_bay': {
    title: 'Tỉnh ngộ nhuốm máu ở Quầy P.102',
    detail:
      'Bà Tư Hoa cả đời sống bằng máu thịt người nghèo, nhưng khi chính anh họ Ông Bảy lại ép một người phụ nữ yếu thế gán thân xác để trừ nợ và cười nhạo cái chết của hàng xóm, nỗi ghê tởm dâng trào khiến bà tự tay kết thúc con quái vật mình từng tiếp sức.',
    clueHint: 'Một tờ giấy vay nợ xé làm đôi nằm cạnh vết ố đậm và dấu phấn tính tiền.',
  },
  'ba_dong->ky_su': {
    title: 'Tình mẫu tử mù quáng trên Sân Thượng',
    detail:
      'Kỹ Sư Khoa định tự thú chuyện cắt điện đêm vụ án cũ để cứu lấy lương tâm đang mục nát. Nhưng nỗi ám ảnh phải giữ bằng được tương lai đứa con duy nhất — cộng với cơn giận khi con mắng bà là kẻ lừa đảo mê tín — đã khiến mọi thứ vượt khỏi tầm kiểm soát.',
    clueHint: 'Ba chân nhang gãy nằm lẫn với đoạn dây đồng bị cắt đứt sắc lẹm.',
  },
  'ky_su->ba_dong': {
    title: 'Kẻ im lặng quay lưng với người sinh ra mình',
    detail:
      'Mẹ anh liên tục dùng lễ cúng và những lời phán ác độc để tống tiền người khốn khổ, thậm chí ép Khoa tiếp tục im lặng về đêm ngắt cầu dao năm 2011. Trong cơn hoảng loạn tột độ, Khoa đã làm điều tàn nhẫn nhất để cắt đứt xiềng xích.',
    clueHint: 'Vệt tro nhang trộn dầu cách điện bám loang lổ trên tay nắm cửa.',
  },
  'hoa_si->nha_bao': {
    title: 'Nét vẽ tội lỗi giữa hai kẻ thuê chung Xưởng 302',
    detail:
      'Chị Vy Nhà Báo tìm thấy bức tranh sơn dầu Khải giấu sau tủ — cảnh anh từng đứng nhìn một vụ bạo hành xảy ra mà không cứu — và đòi công bố nó làm bằng chứng phóng sự. Sợ hãi lẫn nhục nhã biến sự hèn nhát của Khải thành tội ác.',
    clueHint: 'Mẩu vải bạt rách dính sơn đỏ chưa khô hẳn kẹp dưới chân giá vẽ.',
  },
  'ke_toan->thay_cung': {
    title: 'Cháu hại bác vì nỗi nhục nợ nần tầng 4',
    detail:
      'Ông Mười Lành tỉnh ngộ sau nhiều năm hù dọa cướp phòng tầng 4, định giao nộp toàn bộ sổ quỹ và thú nhận luôn việc che giấu khoản thâm hụt bảo trì. Sợ chuyện mình rút tiền quỹ và những góc tối cũ bị phơi bày, Cô Lan Anh đã ra tay trước với chính bác ruột.',
    clueHint: 'Phiếu chi khống bị xé vụn nằm lẫn cạnh lớp tro hương ẩm.',
  },
  'thay_cung->ke_toan': {
    title: 'Mặt nạ từ bi rơi xuống Phòng Thờ',
    detail:
      'Cô Lan Anh dọa sẽ tố cáo toàn bộ trò lừa ma quỷ cưỡng ép người già bán rẻ tầng 4 nếu bác ruột không chia tiền bù lỗ. Trong cơn uất nghẹn vì sợ bị lật tẩy trước lúc kịp chạy trốn, ông lão cầm chuỗi hạt vẫn gây nên án mạng.',
    clueHint: 'Hạt gỗ đứt dây lăn sâu vào kẽ gạch bên dưới sổ thu chi.',
  },
  'tho_ong_nuoc->ca_si': {
    title: 'Cơn ghen độc chiếm ngoài Ban Công Sau',
    detail:
      'Chú Tư Bình không chịu nổi việc vợ cũ sống tự lập và lại còn vô tình bắt gặp ông giấu đồ ăn cắp trong Buồng Bể Nước. Vừa ghen tuông bệnh hoạn vừa sợ mất đường sống, ông trút cơn giận xuống người phụ nữ từng là vợ mình.',
    clueHint: 'Mảnh khuyên tai rơi cạnh vệt bùn đường ống và dấu vết giằng co sát lan can.',
  },
  'ca_si->tho_ong_nuoc': {
    title: 'Khi "người bị phán xét" không còn lùi bước',
    detail:
      'Suốt nhiều năm bị chồng cũ theo dõi, sỉ nhục và đe dọa công khai quá khứ khổ nhục, Chị Nguyệt vẫn cắn răng chịu đựng. Đêm nay khi ông lại chặn đường cưỡng ép cô giữ im lặng về kho đồ trộm, người đàn bà phòng trà đã không còn chạy trốn nữa.',
    clueHint: 'Dấu tay ướt dầu máy in hằn trên tay vịn sát chiếc khăn choàng rơi vội.',
  },

  // === CROSS-HOUSEHOLD ("Cá bé hợp lực ăn cá lớn", cướp bóc, cưỡng ép, bạo lực) ===
  'bao_ve->ong_bay': {
    title: 'Cá bé cắn trả kẻ dắt dây Kho Hầm',
    detail:
      'Ông Bảy Đạt ép Bác Bảo Vệ mở cửa cho băng trộm cướp cất hàng trong Kho Hầm rồi quỵt tiền, lại còn dọa tố ngược để cả nhà 201 đi tù. Con chó giữ cổng bị đạp đến cùng đường đã cắn ngược lại chủ cũ.',
    clueHint: 'Biên lai chia tiền bẩn rách góc, kẹp cạnh vết rỉ sắt từ chùm chìa khóa.',
  },
  'ong_bay->bao_ve': {
    title: 'Dọn sạch nhân chứng cuối cùng ở Sảnh Bảo Vệ',
    detail:
      'Cuốn sổ trực đêm ghi rành rành giờ Ông Bảy kéo người phụ nữ thuê trọ vào Phòng 404 và tuồn đồ ăn cắp qua cửa sau. Với kẻ coi mạng người như rác, giết một ông bảo vệ nghèo chỉ là xóa một dòng chữ.',
    clueHint: 'Trang sổ trực bị xé phăng, còn hằn dấu giày đắt tiền lẫn bụi than.',
  },
  'tho_may->tap_hoa': {
    title: 'Lãi mẹ đẻ lãi con siết cổ Căn 201',
    detail:
      'Bà Tư Hoa nắm sổ nợ cắt cổ và đòi xiết trắng Căn 201 nếu không trả nổi trước rạng sáng, còn cười nhạo cảnh Cô Oanh bị chồng đánh. Cơn uất ức của kẻ bị hút cạn máu suốt nhiều năm đã bùng nổ.',
    clueHint: 'Chiếc cúc áo sẫm màu rơi ngay trên tờ giấy ghi nợ đầy mực đỏ.',
  },
  'co_giao->ong_bay': {
    title: 'Đòi nợ máu cho căn hộ 404',
    detail:
      'Ông Bảy Đạt từng cướp trắng căn hộ 404, đẩy gia đình Cô Hạnh vào cảnh tan vỡ và bị chồng cũ hành hạ. Nghe em họ báo thêm chuyện hắn ép phụ nữ nghèo gán nợ bằng thân xác, lý trí của người giáo viên sụp đổ hoàn toàn.',
    clueHint: 'Nạn nhân vẫn siết chặt góc tờ khế ước giả đã ố vàng.',
  },
  'nha_bao->ong_bay': {
    title: 'Án tử không cần chờ tòa án',
    detail:
      'Chị Vy thu thập đủ bằng chứng Ông Bảy cướp đất, buôn đồ gian và cưỡng ép người thuê nhưng mọi đơn tố cáo đều bị tiền bạc bóp nghẹt. Khi hắn đốt mất tập hồ sơ và nhạo báng nạn nhân, ngòi bút không còn thắng nổi lưỡi dao.',
    clueHint: 'Mẩu báo cháy xém vương mùi khét nồng cạnh chiếc bút bi gãy đôi.',
  },
  'ba_dong->tap_hoa': {
    title: 'Màn mặc cả dơ bẩn giữa hai kẻ buôn nỗi sợ',
    detail:
      'Bà Tư Hoa nắm thóp việc Kỹ Sư Khoa cắt điện đêm vụ án cũ và tìm cách ép giá hai mẹ con sân thượng. Hai kẻ từng sống bám trên nỗi đau hàng xóm cuối cùng lại quay sang xâu xé lẫn nhau.',
    clueHint: 'Vài tờ tiền lẻ rách nát lẫn bụi tro nhang vương dưới bậc thềm.',
  },
  'ky_su->nha_bao': {
    title: 'Bịt miệng kẻ sắp lật mặt bóng tối',
    detail:
      'Chị Vy lấy được nhật ký cầu dao chứng minh Khoa cố ý tắt đèn hành lang tầng 3 đêm xảy ra vụ cướp và cưỡng bức năm xưa. Sợ phải trả giá thay cho cả nhóm đồng lõa, Khoa chọn cách kéo sập một sinh mạng nữa.',
    clueHint: 'Đoạn băng keo đen cách điện bị vứt vội gần ổ cắm ẩm ướt.',
  },
  'hoa_si->chu_sau': {
    title: 'Bóc trần kẻ tống tiền sau cánh cửa Xưởng 302',
    detail:
      'Chú Sáu bóc trộm thư riêng của Họa Sĩ Khải rồi tống tiền nhiều tháng liền, đe dọa sẽ đổ hết tội vẽ tranh khiêu khích và che giấu nhân chứng lên đầu anh. Sự nhẫn nhục của người nghệ sĩ hóa thành cơn điên.',
    clueHint: 'Mẩu khung gỗ nhỏ dính vết sơn dầu đỏ sẫm rơi sát gầm bàn.',
  },
  'bac_si->nha_bao': {
    title: 'Bản án bị chôn vùi dưới lớp áo blouse trắng',
    detail:
      'Bài điều tra của Chị Vy chỉ thẳng vào những tờ giấy "tự ngã" giả mạo mà Bác sĩ Tùng ký để che cho kẻ bạo hành và xâm hại giàu có. Ông ta thà giết thêm một người còn hơn để cả khu biết mình mục nát từ bên trong.',
    clueHint: 'Vài trang ghi chép điều tra bị gạch đỏ nát bét như cơn giận không kìm nổi.',
  },
};

export interface GeneratedMotive {
  title: string;
  detail: string;
  clueHint: string;
}

// Intentionally subtle, overlapping forensic clues so weapon deduction stays challenging!
const WEAPON_METHOD_CLUES: Record<string, string> = {
  wea_bep_dau: 'Có vệt xém mờ gần góc tường cùng mùi hăng khó tả lẫn trong hơi ẩm.',
  wea_binh_xang: 'Nền gạch loang một mảng trơn sẫm và thoáng mùi khét lạ dưới bụi.',
  wea_ban_ui: 'Mặt gỗ gần đó có vết sậm nhiệt nhẹ, cạnh dấu tì phẳng nặng.',
  wea_thuoc_chuot: 'Không thấy cảnh xô xát lớn, quanh bàn chỉ còn chút cặn bột mờ đọng ở đáy ly.',
  wea_thuoc_ngu: 'Hiện trường khá tĩnh lặng, có cảm giác nạn nhân mất sức dần trước khi ngã.',
  wea_day_cap: 'Dấu hằn mảnh nằm ngang gần cổ tay nạn nhân và vài sợi xơ bị giật đứt.',
  wea_day_xich: 'Vết trầy kim loại lặp đều trên cạnh cửa cùng bụi gỉ nâu rất mịn.',
  wea_day_gai: 'Vài sợi thô ráp vương kín trên tay nắm, dấu siết kéo không đều.',
  wea_bua_dinh: 'Mặt gỗ bị lõm mạnh ở một điểm hẹp, tiếng động hẳn đã vang ngắn và đục.',
  wea_ong_nuoc: 'Một vệt cọ xát nặng trên nền nhà đi kèm vết va đập cùn rộng.',
  wea_chao_gang: 'Tường thấp ám lớp bụi xám đen, dấu chạm phẳng không có cạnh sắc.',
  wea_co_le: 'Trên nền vương vết dầu máy cũ lẫn dấu va kim loại khá nặng.',
  wea_tram_huong: 'Mùi khói cũ lẫn tro xám vương đầy quanh chỗ va chạm nặng.',
  wea_guong_vo: 'Ánh đèn hắt lên vài hạt bụi trong suốt cùng một vết rạch ngắn.',
  wea_keo_may: 'Sợi vải sờn bị tách gọn ngang đường cắt mảnh dứt khoát.',
  wea_dao_mo: 'Vết hằn hẹp và sâu bất ngờ, gần như không làm xô lệch đồ đạc.',
  wea_luoi_cua: 'Mép gỗ cạnh đó bị sứt lởm chởm cùng một nhúm mạt mịn màu sẫm.',
  wea_dao_thai: 'Dấu rạch mảnh kéo dài qua nếp áo, vết máu lan ít và gọn.',
};

export function generateMurderMotive(
  culpritId: CharacterId,
  victimId: CharacterId,
  culpritName: string,
  victimName: string,
  weaponName: string,
  roomName: string,
  weaponId?: string,
  sameHousehold?: boolean
): GeneratedMotive {
  const exactKey = `${culpritId}->${victimId}`;
  const exact = PAIR_MOTIVES[exactKey];
  const methodClue = weaponId ? WEAPON_METHOD_CLUES[weaponId] || '' : '';
  const combineHint = (motiveClue: string) =>
    methodClue ? `${motiveClue} ${methodClue}` : motiveClue;

  if (exact) {
    return {
      title: exact.title,
      detail: exact.detail,
      clueHint: combineHint(exact.clueHint),
    };
  }

  const cStory = CHARACTER_STORIES[culpritId];
  const vStory = CHARACTER_STORIES[victimId];
  const hash = (culpritId.length * 17 + victimId.length * 31) % 3;

  if (sameHousehold) {
    return {
      title: 'Hổ dữ ăn thịt con — Phản bội ngay dưới một mái nhà',
      detail: `Người ngoài cứ nghĩ chung một mái nhà thì không bao giờ làm hại nhau. Nhưng ngay tại ${roomName}, những uất ức, bạo lực và bí mật giấu kín đã nổ tung: ${victimName} ${vStory.leverageWhenVictim}, còn ${culpritName} lại ${cStory.secretWhenCulprit}. Trong cơn quẫn bách không còn chỗ trốn, ${culpritName} đã cầm ${weaponName} kết thúc chính người thân cận nhất của mình.`,
      clueHint: combineHint(
        'Hiện trường không có dấu phá khóa — chính người mở cửa quen thuộc nhất đã mang cái chết vào.'
      ),
    };
  }

  if (hash === 0) {
    return {
      title: 'Bịt miệng giữa khu tập thể mục nát',
      detail: `${victimName} ${vStory.leverageWhenVictim}. Biết rõ ${culpritName} ${cStory.secretWhenCulprit}, nạn nhân định đưa sự thật bẩn thỉu ra ánh sáng. Giữa khu B3 nơi ai cũng biết tội ác nhưng đều chọn im lặng, ${culpritName} đã hẹn gặp riêng tại ${roomName} rồi dùng ${weaponName} xóa bỏ nhân chứng.`,
      clueHint: combineHint(
        'Trên nền đất hằn rõ dấu giằng co và một mẩu giấy hẹn bị vò nát — không ai mở cửa dù tiếng động vọng qua vách.'
      ),
    };
  }
  if (hash === 1) {
    return {
      title: 'Cá bé hợp lực nuốt cá lớn — Hoặc kẻ mạnh giẫm nát kẻ yếu',
      detail: `Mọi góc tối ở khu B3 đều nối vào nhau: ${culpritName} ${cStory.secretWhenCulprit}, trong khi ${victimName} lại ${vStory.leverageWhenVictim}. Không có cái ác nào sinh ra vô cớ — tại ${roomName}, lòng tham, nỗi nhục và sự im lặng của hàng xóm đã biến ${weaponName} thành lưỡi dao định đoạt.`,
      clueHint: combineHint(
        'Ai đó đã cố lau sạch vệt ố sẫm và giấu đi thứ giấy tờ khiến cả hai phía đều run sợ.'
      ),
    };
  }
  return {
    title: 'Đe dọa, cưỡng ép và sự trả giá đẫm máu',
    detail: `Nắm được việc ${culpritName} ${cStory.secretWhenCulprit}, ${victimName} đã đẩy cuộc đối đầu vượt qua ranh giới cuối cùng. Sợ những tệ nạn cướp bóc, bạo hành hay xâm hại bị bóc trần giữa chốn đông người, ${culpritName} đã ra tay bằng ${weaponName} ngay trong ${roomName}.`,
    clueHint: combineHint(
      'Một chiếc phong bì trống không đề tên nằm khuất sau góc tối, mặt giấy nhàu nát dấu móng tay.'
    ),
  };
}

export function buildRoomClueFlavor(
  category: 'SUSPECT' | 'WEAPON' | 'ROOM',
  cardName: string,
  roomName: string,
  victimName: string,
  isSpawn: boolean
): string {
  const prefix = isSpawn
    ? `Ngay khi kiểm tra lại quanh ${roomName}, bạn phát hiện`
    : `Là người đầu tiên bước vào ${roomName}, bạn kín đáo nhặt được`;

  if (category === 'SUSPECT') {
    return `${prefix} bằng chứng ngoại phạm của ${cardName}: một tờ hóa đơn đóng dấu giờ trùng khít lúc ${victimName} gặp nạn. Người này chắc chắn không thể ra tay.`;
  }
  if (category === 'WEAPON') {
    return `${prefix} món đồ "${cardName}" nằm nguyên vẹn dưới lớp bụi dày không có dấu vân tay hay vết xước mới. Đây không phải hung khí gây án.`;
  }
  return `${prefix} ghi chép niêm phong xác nhận "${cardName}" hoàn toàn yên ắng, không có dấu giằng co hay mùi lạ liên quan tới ${victimName}. Nơi này không phải hiện trường.`;
}
