import {
  CHAR_BY_ID,
  CHARACTERS,
  type CharacterDef,
  type ClueCard,
  type EvidenceArtifact,
  type EvidenceFormat,
  ROOM_BY_ID,
  ROOMS,
  type RoomDef,
  WEAPON_CARDS,
} from './gameData.ts';

const WEAPON_CATEGORY_META: Record<
  string,
  { key: 'SHARP' | 'BLUNT' | 'HEAT_POISON' | 'BINDING'; label: string; desc: string }
> = {
  wea_guong_vo: { key: 'SHARP', label: 'Nhóm cạnh sắc / cứa', desc: 'có dấu tách sợi vải gọn hoặc vết rạch hẹp trên bề mặt' },
  wea_keo_may: { key: 'SHARP', label: 'Nhóm cạnh sắc / cứa', desc: 'dấu cắt hẹp bất thường nhưng ít bụi va chạm xung quanh' },
  wea_dao_mo: { key: 'SHARP', label: 'Nhóm cạnh sắc / cứa', desc: 'đường rạch mảnh kín đáo, hầu như không xô lệch đồ đạc' },
  wea_luoi_cua: { key: 'SHARP', label: 'Nhóm cạnh sắc / cứa', desc: 'mép gỗ cạnh đó bị sứt nhẹ cùng ít mạt kim loại rất mịn' },
  wea_dao_thai: { key: 'SHARP', label: 'Nhóm cạnh sắc / cứa', desc: 'có vết xước mảnh dài chạy chéo qua vật cản' },

  wea_bua_dinh: { key: 'BLUNT', label: 'Nhóm vật nặng / va đập', desc: 'mặt gỗ và tường thấp có vết lõm nặng kèm bụi vương' },
  wea_ong_nuoc: { key: 'BLUNT', label: 'Nhóm vật nặng / va đập', desc: 'có dấu kéo cọ xát nặng nề trên sàn lạnh' },
  wea_chao_gang: { key: 'BLUNT', label: 'Nhóm vật nặng / va đập', desc: 'dấu va đập phẳng, nặng tay, để lại mảng bụi tối' },
  wea_co_le: { key: 'BLUNT', label: 'Nhóm vật nặng / va đập', desc: 'vết cấn sắt chắc nịch kèm ít dầu máy loang mờ' },
  wea_tram_huong: { key: 'BLUNT', label: 'Nhóm vật nặng / va đập', desc: 'vết tì rất nặng nằm cạnh lớp tro bụi xám' },

  wea_bep_dau: { key: 'HEAT_POISON', label: 'Nhóm nhiệt / hóa chất', desc: 'mùi hăng thoảng qua cùng vệt sậm màu không rõ nguồn' },
  wea_thuoc_chuot: { key: 'HEAT_POISON', label: 'Nhóm nhiệt / hóa chất', desc: 'ít dấu giằng co, đọng lại cảm giác có chất lạ hòa tan' },
  wea_binh_xang: { key: 'HEAT_POISON', label: 'Nhóm nhiệt / hóa chất', desc: 'vệt lỏng trơn mờ bốc mùi gắt khó tan trong phòng kín' },
  wea_thuoc_ngu: { key: 'HEAT_POISON', label: 'Nhóm nhiệt / hóa chất', desc: 'hiện trường yên ắng khác thường như nạn nhân lả đi nhanh' },
  wea_ban_ui: { key: 'HEAT_POISON', label: 'Nhóm nhiệt / hóa chất', desc: 'có dấu biến màu do sức nóng áp trực tiếp lên nền vải' },

  wea_day_cap: { key: 'BINDING', label: 'Nhóm dây / trói siết', desc: 'có vệt hằn chạy vòng quanh điểm tựa thấp' },
  wea_day_xich: { key: 'BINDING', label: 'Nhóm dây / trói siết', desc: 'nhiều vết xước song song lặp đều trên khung gỗ' },
  wea_day_gai: { key: 'BINDING', label: 'Nhóm dây / trói siết', desc: 'vài sợi xơ thô ráp vướng lại ở cạnh ghế đổ' },
};

// Ambiguous poetic blur pools — deliberately overlap multiple rooms/floors/suspects/weapons
// so redacted documents NEVER leak exact "(T3-P.404)" or "(Căn 201)" codes!
function getBlurredRoomHint(room?: RoomDef): string {
  if (!room) {
    return 'Một căn buồng u tối và kín tiếng trong khu B3, nơi ánh đèn ít khi chiếu tới và người ngoài hiếm khi bén mảng.';
  }
  if (room.floor >= 3) {
    const pool = [
      'Trong một căn phòng u tối và bí ẩn nằm trên tầng cao, nơi gió đêm rít qua kẽ cửa và hiếm ai dám bén mảng một mình.',
      'Một góc khuất vắng lặng phía trên cao của tòa nhà, phủ đầy bụi ẩm và mùi vôi cũ khó tan.',
      'Nơi nằm trên những tầng vắng tiếng người, đèn hành lang chập chờn không đủ soi hết mảng tường loang rêu.',
    ];
    return pool[room.id.length % pool.length];
  }
  const pool = [
    'Một không gian sinh hoạt cũ kỹ ở những tầng thấp, nơi người ra kẻ vào mỗi ngày nhưng sau đêm mưa lại im bặt lạ thường.',
    'Một căn phòng đóng chốt lặng lẽ nằm quanh dãy tường thấp ẩm lạnh, nơi mọi tiếng động đều dễ bị vặn nhỏ tivi che khuất.',
    'Một góc chật hẹp gần lối qua lại chung ở khu dưới, tưởng chừng quen thuộc mà ai cũng ngại nhìn sâu vào bên trong.',
  ];
  return pool[room.id.length % pool.length];
}

function getBlurredSuspectHint(char?: CharacterDef): string {
  const pool = [
    'Một bóng người quen mặt từng đi ngang dãy hành lang đêm đó, ánh mắt lảng tránh và vạt áo vẫn còn ướt nước mưa.',
    'Một cư dân sống lặng lẽ giữa những bức tường mỏng khu B3, nắm giữ ít nhiều uẩn khúc mà chẳng hàng xóm nào dám gọi tên.',
    'Người ấy xuất hiện vội vã trong đêm cúp điện, nhưng cả tên lẫn số căn hộ trên tờ giấy đều đã bị mực đen nuốt trọn.',
  ];
  const seed = char ? char.id.length + char.startRoom.length : 1;
  return pool[seed % pool.length];
}

function getBlurredWeaponHint(weaponKey?: 'SHARP' | 'BLUNT' | 'HEAT_POISON' | 'BINDING'): string {
  const pool = [
    'Một món đồ cũ kỹ nằm khuất sau góc tủ phủ bụi — dấu chữ mô tả chất liệu lẫn hình dáng đều đã bị quệt mực nhòe đặc.',
    'Một vật dụng quen thuộc trong sinh hoạt hằng ngày của khu tập thể, nhưng không còn đọc được là vật cứng, sắc hay hóa chất.',
    'Tang vật được nhắc tới vốn không hề hiếm trong tòa nhà này, song nét chữ nhận diện đã loang đen hoàn toàn.',
  ];
  const idx =
    weaponKey === 'SHARP' ? 0 : weaponKey === 'BLUNT' ? 1 : 2;
  return pool[idx % pool.length];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickFormatForRoom(room: RoomDef, category: 'SUSPECT' | 'WEAPON' | 'ROOM'): EvidenceFormat {
  if (room.id === 'phong_kham') return 'MEDICAL';
  if (room.id === 'tiem_tap_hoa') return Math.random() < 0.55 ? 'LEDGER' : 'RECEIPT';
  if (room.id === 'sanh_bao_ve') return 'POLICE_NOTE';
  if (room.id === 'xuong_ve') return 'NEWSPAPER';
  if (room.id === 'can_ho_202') return 'LETTER';
  if (category === 'SUSPECT') return shuffle<EvidenceFormat>(['NEWSPAPER', 'RECEIPT', 'LETTER'])[0];
  if (category === 'WEAPON') return shuffle<EvidenceFormat>(['POLICE_NOTE', 'LEDGER', 'MEDICAL'])[0];
  return shuffle<EvidenceFormat>(['NEWSPAPER', 'LEDGER', 'LETTER'])[0];
}

function makeArtifactId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function buildEliminationArtifact(
  card: ClueCard,
  room: RoomDef,
  victim: CharacterDef,
  activeSuspectCards: ClueCard[],
  isSpawn: boolean
): EvidenceArtifact {
  const format = pickFormatForRoom(room, card.category);
  const foundPrefix = isSpawn
    ? `Phát hiện ngay tại nơi bạn xuất phát (${room.name})`
    : `Vật chứng giấu kín bạn tìm thấy khi bước vào ${room.name}`;

  if (card.category === 'SUSPECT') {
    const suspectChar = Object.values(CHAR_BY_ID).find((c) => c.cardId === card.id);
    const displayName = suspectChar ? `${suspectChar.name} (${suspectChar.fullName})` : card.name;
    const apt = suspectChar?.apartment || 'Khu B3';
    const distractors = shuffle(activeSuspectCards.filter((c) => c.id !== card.id)).slice(0, 2);

    const isReceipt = format === 'RECEIPT';
    const isNewspaper = format === 'NEWSPAPER';

    const title = isReceipt
      ? `Biên lai ngoại phạm đêm 23:40`
      : isNewspaper
        ? `Tin ngắn trang 4: Nhân chứng đầu ngõ lúc mất điện`
        : `Trang sổ trực / Thư xác nhận giờ giấc`;

    const paragraphs = isReceipt
      ? [
          `Cửa hàng tạp hóa & hiệu thuốc đầu ngõ xác nhận người có chữ ký "${suspectChar?.fullName || card.name}" (cư dân ${apt}) đã đứng chờ mua pin đèn và ký nhận đổi tiền lẻ đúng khoảng 23:32 – 23:48.`,
          `Chủ tiệm ghi chú rõ người này mặc áo mưa sẫm, đi bộ ngược hướng khu B3 đúng lúc tiếng thét bị nghẹn lại trong ngõ sâu.`,
          foundPrefix + ' — tờ phiếu in mờ bị kẹp sâu dưới khe tủ.',
        ]
      : isNewspaper
        ? [
          `“...Đêm qua, vào đúng thời điểm cánh cổng sắt khu B3 bất ngờ khóa xích lúc 23:40, nhân chứng xác nhận đã bắt gặp ${displayName} đang loay hoay gọi điện ở trạm công cộng ngoài đầu đường lớn...”`,
          `Cảnh sát khu vực ghi nhận dấu giờ cuộc gọi trùng khớp hoàn toàn với thời điểm ${victim.name} gặp nạn. Bản tin cắt nham nhở này từng bị ai đó ém nhẹm.`,
          foundPrefix + '.',
        ]
        : [
          `Ghi chép viết vội trước lúc phong tỏa: “23:35 tới 23:50 tôi gặp ${displayName} đứng trú mưa tận bên ngoài hàng rào sắt đối diện bốt điện thoại. Lúc quay lại thấy đèn hành lang tắt phụt mới biết ${victim.name} đã xảy ra chuyện.”`,
          `Nét mực xanh còn rõ dấu tay ấn mạnh. Có vẻ ai đó đã gấp đôi mảnh giấy này rồi giấu kỹ trong ${room.name}.`,
          foundPrefix + '.',
        ];

    const options = shuffle([
      { id: card.id, label: `Loại trừ nghi phạm: ${card.name}` },
      ...distractors.map((d) => ({ id: d.id, label: `Loại trừ nghi phạm: ${d.name}` })),
    ]);

    return {
      id: makeArtifactId('ev'),
      roomId: room.id,
      roomName: room.name,
      isSpawn,
      kind: 'ELIMINATION',
      format,
      masthead:
        format === 'NEWSPAPER'
          ? 'NHẬT BÁO ĐÔ THỊ · SỐ 418'
          : format === 'RECEIPT'
            ? 'PHIẾU THU & XÁC NHẬN GIỜ'
            : format === 'MEDICAL'
              ? 'TRẠM Y TẾ KHU B3'
              : 'SỔ TAY & THƯ LƯU TRỮ',
      dateStamp: '23:40 · Đêm mưa ngâu',
      stampText: 'BẰNG CHỨNG NGOẠI PHẠM',
      title,
      subtitle: `${room.name} (${room.code})`,
      paragraphs,
      marginNote: `Khoanh bút đỏ: “Khớp đúng khung giờ ${victim.name} gặp nạn.”`,
      blurredClue: getBlurredSuspectHint(suspectChar),
      blurredSubtitle: `Hồ sơ nhặt tại ${room.name} · Tên & căn hộ bị mực nuốt kín`,
      signature: 'Lưu trữ nội bộ',
      puzzle: {
        question: 'Đọc kỹ tài liệu trên — ai là người có bằng chứng ngoại phạm chắc chắn?',
        options,
        correctOptionId: card.id,
        wrongHint: 'Chưa đúng rồi — kiểm tra kỹ lại manh mối giờ giấc lúc 23:32–23:48!',
        rewardNote: `Xác minh từ ${room.name}: ${card.name} có bằng chứng ngoại phạm lúc 23:40 (đã gạch loại trừ).`,
        revealCardId: card.id,
      },
      solved: false,
    };
  }

  if (card.category === 'WEAPON') {
    const distractors = shuffle(WEAPON_CARDS.filter((c) => c.id !== card.id)).slice(0, 2);
    const meta = WEAPON_CATEGORY_META[card.id];

    const paragraphs = [
      `Mục kiểm kê vật dụng sót lại sau giờ giới nghiêm tại khu B3: món "${card.name}" (${card.detail.toLowerCase()}) vẫn nằm nguyên tại góc kệ cũ, phủ kín lớp bụi khô đều đặn không hề có dấu xê dịch hay lau chùi.`,
      `Chuyên viên ghi chú bằng bút chì ở lề giấy: bề mặt hoàn toàn sạch sẽ, không dính vết sơn, dầu, hay bất kỳ dấu va chạm mới nào liên quan tới cái chết của ${victim.name}.`,
      `${foundPrefix}. Ai đó hẳn đã giấu tờ kiểm kê này đi để kéo dài sự hoang mang và đổ vạ cho kẻ khác.`,
    ];

    const options = shuffle([
      { id: card.id, label: `Loại trừ hung khí: ${card.name}` },
      ...distractors.map((d) => ({ id: d.id, label: `Loại trừ hung khí: ${d.name}` })),
    ]);

    return {
      id: makeArtifactId('ev'),
      roomId: room.id,
      roomName: room.name,
      isSpawn,
      kind: 'ELIMINATION',
      format,
      masthead:
        format === 'MEDICAL'
          ? 'BIÊN BẢN KHÁM NGHIỆM · B3'
          : format === 'POLICE_NOTE'
            ? 'BIÊN BẢN NIÊM PHONG TANG VẬT'
            : 'SỔ KIỂM KÊ VẬT DỤNG CŨ',
      dateStamp: '00:15 · Kiểm tra ban đầu',
      stampText: 'KHÔNG DẤU VẾT MỚI',
      title: `Ghi nhận bề mặt nguyên vẹn của một vật dụng`,
      subtitle: `${room.name} (${room.code})`,
      paragraphs,
      marginNote: 'Ghi chú lề: “Lớp bụi còn nguyên — loại khỏi danh sách gây án.”',
      blurredClue: getBlurredWeaponHint(meta?.key),
      blurredSubtitle: `Hồ sơ nhặt tại ${room.name} · Tên & mô tả vật dụng đã bị nhòe`,
      signature: 'Tổ kiểm tra đêm',
      puzzle: {
        question: 'Theo biên bản kiểm kê, món đồ nào CHẮC CHẮN không phải hung khí?',
        options,
        correctOptionId: card.id,
        wrongHint: 'Hãy đọc lại dòng ghi nhận vật nằm nguyên dưới lớp bụi khô!',
        rewardNote: `Xác minh từ ${room.name}: "${card.name}" còn nguyên bụi, không phải hung khí (đã gạch loại trừ).`,
        revealCardId: card.id,
      },
      solved: false,
    };
  }

  // ROOM elimination
  const targetRoom = ROOMS.find((r) => r.cardId === card.id);
  const distractors = shuffle(ROOMS.filter((r) => r.cardId !== card.id)).slice(0, 2);

  const paragraphs = [
    `Kiểm tra chéo sổ trực hành lang và chốt cửa bên trong: khu vực "${card.name}"${targetRoom ? ` (${targetRoom.floorLabel} · ${targetRoom.code})` : ''} đã bị kẹt chốt rỉ sét từ chập tối, mạng nhện giăng kín khe cửa không hề bị xé rách.`,
    `Bên trong không khí ẩm nhưng yên ắng, không có mùi lạ, không có dấu giày kéo lê hay dấu giằng co nào liên quan tới ${victim.name}.`,
    `${foundPrefix}.`,
  ];

  const options = shuffle([
    { id: card.id, label: `Loại trừ hiện trường: ${card.name}` },
    ...distractors.map((d) => ({ id: d.cardId, label: `Loại trừ hiện trường: ${d.name}` })),
  ]);

  return {
    id: makeArtifactId('ev'),
    roomId: room.id,
    roomName: room.name,
    isSpawn,
    kind: 'ELIMINATION',
    format,
    masthead:
      format === 'NEWSPAPER'
        ? 'PHÓNG SỰ KHU TẬP THỂ B3'
        : format === 'LEDGER'
          ? 'SỔ NIÊM PHONG CĂN HỘ'
          : 'GHI CHÉP BAN QUẢN LÝ',
    dateStamp: '00:05 · Rà soát 4 tầng',
    stampText: 'CỬA KẸT TỪ CHIỀU',
    title: `Báo cáo kiểm tra khu vực không bị đột nhập`,
    subtitle: `Phát hiện tại ${room.name}`,
    paragraphs,
    marginNote: 'Bút đỏ gạch chéo: “Không có dấu giằng co — loại khỏi hiện trường.”',
    blurredClue: getBlurredRoomHint(targetRoom),
    blurredSubtitle: `Phát hiện tại ${room.name} · Tên phòng, tầng & mã hiệu đã bị mực che`,
    signature: 'Trực đêm B3',
    puzzle: {
      question: 'Tài liệu này chứng minh căn phòng nào KHÔNG PHẢI hiện trường vụ án?',
      options,
      correctOptionId: card.id,
      wrongHint: 'Kiểm tra lại mô tả khu vực bị kẹt chốt rỉ sét từ chập tối!',
      rewardNote: `Xác minh từ ${room.name}: ${card.name} không có dấu đột nhập (đã gạch loại trừ).`,
      revealCardId: card.id,
    },
    solved: false,
  };
}

export function buildInsightArtifacts(
  solution: { suspect: ClueCard; weapon: ClueCard; room: ClueCard },
  victim: CharacterDef,
  motiveTitle: string
): { roomId: typeof ROOMS[number]['id']; artifact: EvidenceArtifact }[] {
  const culpritChar = Object.values(CHAR_BY_ID).find((c) => c.cardId === solution.suspect.id);
  const crimeRoomDef = ROOMS.find((r) => r.cardId === solution.room.id) || ROOMS[0];
  const weaponMeta =
    WEAPON_CATEGORY_META[solution.weapon.id] || WEAPON_CATEGORY_META.wea_ong_nuoc;

  const pickedRooms = shuffle(ROOMS).slice(0, 3);

  // 1. Forensic Weapon Category Artifact (narrows 18 weapons down to 3-5!)
  const catChoices = [
    { id: 'SHARP', label: 'Nhóm cạnh sắc / cứa (gương, kéo, dao, lưỡi cưa)' },
    { id: 'BLUNT', label: 'Nhóm vật nặng / va đập (búa, ống, chảo, cờ lê, lư hương)' },
    { id: 'HEAT_POISON', label: 'Nhóm nhiệt / hóa chất (bếp dầu, thuốc, dầu hỏa, bàn ủi)' },
    { id: 'BINDING', label: 'Nhóm dây / trói siết (cáp điện, xích sắt, thừng gai)' },
  ];
  const forensicRoom = pickedRooms[0];
  const weaponInsight: EvidenceArtifact = {
    id: makeArtifactId('ins_wea'),
    roomId: forensicRoom.id,
    roomName: forensicRoom.name,
    isSpawn: false,
    kind: 'INSIGHT',
    format: 'MEDICAL',
    masthead: 'PHIẾU NHẬN ĐỊNH PHÁP Y · MẬT',
    dateStamp: '00:28 · Tầng 2',
    stampText: 'MANH MỐI CỐT LÕI',
    title: 'Nhận định sơ bộ về tính chất hung khí',
    subtitle: `Tìm thấy trong ${forensicRoom.name}`,
    paragraphs: [
      `Khi ghé lại kiểm tra thi thể ${victim.name} trước lúc đèn vụt tắt, người viết ghi rõ những đặc điểm vật lý mờ nhạt sau: “Trên hiện trường ghi nhận ${weaponMeta.desc}.”`,
      'Bản nhận định này không chỉ ra đích danh món đồ — nhưng ai nắm được nó sẽ biết kẻ thủ ác đã chọn cách gây đau đớn nào.',
    ],
    marginNote: 'Khoanh bút chì: “Đối chiếu kỹ cơ chế thương tích với 18 hung khí!”',
    blurredClue:
      'Phần mô tả vết thương đã bị quệt mực đen kín mít. Chỉ thoáng nghe người ta thì thầm rằng thương tích để lại rất kín đáo nhưng lạnh lùng.',
    blurredSubtitle: `Tài liệu mật tại ${forensicRoom.name} · Kết luận pháp y bị che mờ`,
    signature: 'Ghi chép pháp y',
    puzzle: {
      question: 'Hung khí THẬT SỰ của vụ án nghiêng về nhóm nào sau đây?',
      options: catChoices,
      correctOptionId: weaponMeta.key,
      wrongHint: 'Đọc lại mô tả dấu vết vật lý ở đoạn đầu tờ phiếu!',
      rewardNote: `PHÁP Y QUAN TRỌNG: Hung khí thật thuộc ${weaponMeta.label}!`,
    },
    solved: false,
  };

  // 2. Floor of the True Crime Scene (narrows 16 rooms down to 4!)
  const floorRoom = pickedRooms[1];
  const floorLabels: Record<1 | 2 | 3 | 4, string> = {
    1: 'Tầng 1 (Sảnh Bảo Vệ, Tạp Hóa, Kho Hầm, Cầu Thang T1)',
    2: 'Tầng 2 (Căn 201, Căn 202, Phòng Y Tế, Cầu Thang T2)',
    3: 'Tầng 3 (Phòng 404, Xưởng Vẽ 302, Hành Lang Tối, Sân Thượng)',
    4: 'Tầng 4 (Gác Mái Cổ, Bể Nước, Phòng Thờ, Ban Công Sau)',
  };
  const floorFlavor: Record<1 | 2 | 3 | 4, string> = {
    1: 'Có bụi đất ẩm từ cổng sắt và vệt rêu thấp bám đầy đế giày. Tiếng va chạm vọng ra từ khu trệt / hầm thấp nhất.',
    2: 'Tiếng kéo ghế và cãi vã vang qua sàn gạch bông ngay lưng chừng tòa nhà — tầng sinh hoạt nơi mọi tiếng kêu cứu đều bị làm ngơ.',
    3: 'Hơi ẩm từ bức tường cấm và ánh đèn chập chờn loang trên hành lang tối ở khu vực tầng ba.',
    4: 'Gió đêm lùa mạnh, mái gỗ và bụi tro trên tầng cao nhất rung nhẹ mỗi khi có bước chân nặng nề.',
  };
  const floorInsight: EvidenceArtifact = {
    id: makeArtifactId('ins_flr'),
    roomId: floorRoom.id,
    roomName: floorRoom.name,
    isSpawn: false,
    kind: 'INSIGHT',
    format: 'NEWSPAPER',
    masthead: 'NHẬT BÁO KHU B3 · PHỤ BẢN ĐÊM',
    dateStamp: '23:55 · Tin cắt vội',
    stampText: 'TRỌNG TÂM HIỆN TRƯỜNG',
    title: 'Tiếng động cuối cùng vọng ra từ tầng nào?',
    subtitle: `Tìm thấy trong ${floorRoom.name}`,
    paragraphs: [
      `Nhiều hộ dân mất ngủ thuật lại cùng một chi tiết về khoảnh khắc ${victim.name} kêu cứu: ${floorFlavor[crimeRoomDef.floor]}`,
      'Ai đang cầm tờ cắt báo này sẽ đi trước cả khu một bước dài khi khoanh vùng hiện trường thực sự.',
    ],
    marginNote: 'Bút chì xanh: “Đọc kỹ chi tiết bụi đất, gạch bông, đèn hỏng hay gió tầng cao!”',
    blurredClue:
      'Đoạn miêu tả tầng lầu đã bị nước mưa và mực đen làm loang nát — chỉ còn dòng chữ mơ hồ: “Tiếng động vọng tới từ nơi ánh đèn không với tới, cao hay thấp chẳng ai còn dám khẳng định.”',
    blurredSubtitle: `Tin cắt tại ${floorRoom.name} · Thông tin tầng lầu đã bị nhòe`,
    signature: 'Ghi chép phóng viên',
    puzzle: {
      question: 'Theo mẩu báo trên, HIỆN TRƯỜNG thật sự nằm ở tầng nào?',
      options: [
        { id: 'F1', label: floorLabels[1] },
        { id: 'F2', label: floorLabels[2] },
        { id: 'F3', label: floorLabels[3] },
        { id: 'F4', label: floorLabels[4] },
      ],
      correctOptionId: `F${crimeRoomDef.floor}`,
      wrongHint: 'Đọc kỹ chi tiết không gian (trệt/hầm, tầng sinh hoạt, khu cấm tầng 3 hay tầng áp mái)!',
      rewardNote: `HIỆN TRƯỜNG QUAN TRỌNG: Vụ án thực sự xảy ra tại ${floorLabels[crimeRoomDef.floor]}!`,
    },
    solved: false,
  };

  // 3. Household / Motive Tear-out Letter hinting at the culprit's apartment & motive!
  const motiveRoom = pickedRooms[2];
  const culpritApt = culpritChar?.apartment || 'Tầng 2';
  const culpritFloorNum = culpritChar ? ROOM_BY_ID[culpritChar.startRoom].floor : 2;
  const culpritHousehold = culpritChar?.household || 'Khu B3';
  const distractorHouseholds = shuffle(
    Array.from(
      new Set(
        Object.values(CHAR_BY_ID)
          .map((c) => c.household)
          .filter((h) => h !== culpritHousehold)
      )
    )
  ).slice(0, 2);

  const motiveInsight: EvidenceArtifact = {
    id: makeArtifactId('ins_mot'),
    roomId: motiveRoom.id,
    roomName: motiveRoom.name,
    isSpawn: false,
    kind: 'INSIGHT',
    format: 'LETTER',
    masthead: 'LÁ THƯ XÉ DỞ · KHÔNG ĐỀ TÊN',
    dateStamp: '22:10 · Trước khi khóa cổng',
    stampText: 'GỢI Ý ĐỘNG CƠ',
    title: `Mẩu thư nhắc tới bí mật "${motiveTitle}"`,
    subtitle: `Tìm thấy trong ${motiveRoom.name}`,
    paragraphs: [
      `“Tôi biết ${victim.name} sắp đem chuyện cũ ra nói trước cả khu. Đừng tưởng người bên ${culpritHousehold} (${culpritApt}) chịu ngồi yên nhìn mọi thứ sụp đổ...”`,
      'Dòng chữ cuối bị nhòe nước mưa, chỉ kịp thấy nét chữ run rẩy nhắc đến nỗi sợ hãi vỡ lở giữa những kẻ từng chung sống hoặc bắt tay dưới mái nhà B3.',
    ],
    marginNote: 'Bút bi đỏ: “Khoanh lại các cư dân cùng mái nhà — ruột thịt cũng có thể phản bội!”',
    blurredClue:
      'Tên hộ gia đình lẫn số căn hộ trong ngoặc đều đã bị gạch mực dày đặc. Thứ còn sót lại chỉ là lời đe dọa lạnh người về một mái nhà bề ngoài im lìm nhưng bên trong đã nát vụn.',
    blurredSubtitle: `Thư mật tại ${motiveRoom.name} · Danh tính hộ gia đình bị che kín`,
    signature: 'Người giấu tên',
    puzzle: {
      question: 'Lá thư xé dở đang ám chỉ người có liên quan tới hộ gia đình nào?',
      options: shuffle([
        { id: culpritHousehold, label: `${culpritHousehold} (${culpritApt})` },
        ...distractorHouseholds.map((h) => ({ id: h, label: h })),
      ]),
      correctOptionId: culpritHousehold,
      wrongHint: 'Đọc lại đoạn trích trong ngoặc kép — tên hộ gia đình nằm ngay ở giữa!',
      rewardNote: `ĐỘNG CƠ QUAN TRỌNG: Nghi vấn xoay quanh ${culpritHousehold} (${culpritApt}, khu vực tầng ${culpritFloorNum}) — liên quan vụ "${motiveTitle}"!`,
    },
    solved: false,
  };

  return [
    { roomId: forensicRoom.id, artifact: weaponInsight },
    { roomId: floorRoom.id, artifact: floorInsight },
    { roomId: motiveRoom.id, artifact: motiveInsight },
  ];
}

// Fully scrub quotes, names, room codes, floor labels, weapon descriptions,
// AND trailing parentheticals "(...)" so Vong Nhập's ink redaction is genuinely challenging!
export function applyRedactionToArtifact(artifact: EvidenceArtifact): EvidenceArtifact {
  if (!artifact.redacted) return artifact;

  const fallbackBlur =
    artifact.blurredClue ||
    'Một chi tiết trọng yếu (gồm cả mã hiệu trong ngoặc) đã bị vệt mực đen nuốt chửng hoàn toàn — hãy rửa sạch bằng Nước Muối Thanh Tẩy hoặc Thanh Tẩy của Pháp Sư.';

  const maskedParagraphs = artifact.paragraphs.map((p, idx) => {
    if (idx === 2) return p;

    // For redacted INSIGHT artifacts, completely obscure the key clue sentence in paragraph 0
    if (artifact.kind === 'INSIGHT' && idx === 0) {
      return '[Vết mực đen dày đặc đã loang đè lên toàn bộ nội dung quan trọng — cả tên gọi, địa điểm, dấu vết lẫn phần chú thích trong ngoặc đều không còn đọc rõ.]';
    }

    // 1. Remove quoted phrases PLUS any trailing parenthetical codes like "(Tầng 3 · P.404)" or "(cư dân Căn 201 · Tầng 2)"
    let out = p
      .replace(/“[^”]{10,160}”(\s*\([^)]*\))?/g, '“[đoạn trích bị mực đen nuốt kín]”')
      .replace(/"[^"]{2,60}"(\s*\([^)]*\))?/g, '[bị che kín]')
      .replace(/\s*\([^)]*(Tầng|Căn|P\.\d|HẦM|CT-|HL-|MÁI|AM-|TN-|PT-|BC-|cư dân)[^)]*\)/gi, ' [mã bị nhòe]');

    // 2. For the main alibi / elimination paragraph 0, strip households, rooms, suspect names, weapon names & parentheticals
    if (idx === 0) {
      out = out
        .replace(/Gia đình\s+\d+|Nhà\s+(?:Y Tế|Tạp Hóa|Tầng 4|Tháp Nước)|Mẹ con Tầng 3|Trọ 302/gi, '[mái nhà bị che]')
        .replace(/Phòng\s+404|Căn\s+(?:Hộ\s+)?\d+|Xưởng\s+(?:Vẽ\s+)?302|Hành Lang Tối|Sân Thượng[^,.]*|Gác Mái Cổ|Buồng Bể Nước|Phòng Thờ Tập Thể|Ban Công Phía Sau|Nhà Kho Hầm|Quầy Tạp Hóa|Sảnh Bảo Vệ|Phòng Y Tế Cũ|Cầu Thang T\d/gi, '[địa điểm bị nhòe]')
        .replace(/\s*\([^)]{2,100}\)/g, ' [chi tiết bị nhòe]');

      for (const ch of CHARACTERS) {
        if (artifact.puzzle.revealCardId === ch.cardId) {
          out = out.split(ch.name).join('[tên bị mực nuốt]');
          out = out.split(ch.fullName).join('[họ tên bị nhòe]');
        }
      }
      for (const w of WEAPON_CARDS) {
        if (artifact.puzzle.revealCardId === w.id) {
          out = out.split(w.name).join('[tang vật bị nhòe]');
        }
      }

      if (out === p) {
        const words = out.split(' ');
        if (words.length > 10) {
          out = [
            ...words.slice(0, 5),
            '[vết mực loang kín]',
            ...words.slice(Math.min(words.length - 4, 15)),
          ].join(' ');
        }
      }
    }

    // 3. Remove any stray floor/detail parenthetical in paragraph 1
    if (idx === 1) {
      out = out.replace(/\s*\([^)]{3,80}\)/g, ' [nhòe mực]');
    }

    return out;
  });

  // Also avoid leaking the culprit's exact motive or room in the headline/subtitle when redacted
  const safeTitle =
    artifact.kind === 'INSIGHT' && artifact.title.includes('"')
      ? 'Mẩu thư xé dở [tiêu đề bị mực đen che khuất]'
      : artifact.title;

  return {
    ...artifact,
    title: safeTitle,
    subtitle: artifact.blurredSubtitle || `Tài liệu bị mực che kín · Tìm tại ${artifact.roomName}`,
    paragraphs: maskedParagraphs,
    marginNote: '✎ [Ghi chú bút đỏ bên lề đã bị mực đen quệt nhòe — không đọc được.]',
    blurredClue: fallbackBlur,
    redactedNote:
      'Mực đen đã loang đè lên cả từ khóa lẫn dấu ngoặc ghi mã/vị trí! Bạn có thể suy luận từ đoạn mô tả mờ bên dưới, hoặc dùng Nước Muối Thanh Tẩy / Pháp Sư Thanh Tẩy để rửa sạch.',
  };
}
