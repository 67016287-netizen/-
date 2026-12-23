export interface CampusBuildingInfo {
  id: string;
  nameTh: string;
  nameEn: string;
  shortLabel: string;
  zoneTh: string;
  color: string;
  descriptionTh: string;
  highlightsTh: string[];
  labelPos: [number, number, number];
  camPos: [number, number, number];
  camTarget: [number, number, number];
}

export const OVERVIEW_CAMERA: {
  pos: [number, number, number];
  target: [number, number, number];
} = {
  pos: [22, 62, 84],
  target: [-2, 0, -2],
};

export const CAMPUS_BUILDINGS: CampusBuildingInfo[] = [
  {
    id: 'gate',
    nameTh: 'ประตูหน้าโรงเรียน',
    nameEn: 'School Main Gate',
    shortLabel: 'ประตูโรงเรียน',
    zoneTh: 'ด้านหน้า (ทิศตะวันออกเฉียงเหนือ)',
    color: '#d97706',
    descriptionTh:
      'ทางเข้าหลักฝั่งทิศตะวันออกเฉียงเหนือ ถนนตรงเข้าสู่รั้วโรงเรียนสามพรานวิทยา พร้อมป้อมยามและศาลารอรถหน้าโรงเรียน',
    highlightsTh: ['ถนนสายหลักเข้าโรงเรียน', 'ป้ายชื่อโรงเรียนสามพรานวิทยา', 'ศาลารอรถ'],
    labelPos: [44, 11.5, -35],
    camPos: [68, 17, -14],
    camTarget: [40, 2.5, -35],
  },
  {
    id: 'building1',
    nameTh: 'ตึก 1',
    nameEn: 'Building 1',
    shortLabel: 'ตึก 1',
    zoneTh: 'โซนเหนือ / ขวา',
    color: '#475569',
    descriptionTh:
      'อาคารเรียนแนวยาว 3 ชั้น โทนสีขาว-เทาเข้ม ตั้งอยู่ริมถนนด้านเหนือติดกับประตูหน้าโรงเรียน',
    highlightsTh: ['อาคารเรียน 3 ชั้น', 'ห้องเรียนและห้องสำนักงาน', 'ระเบียงทางเดินกว้าง'],
    labelPos: [13, 14.5, -44.5],
    camPos: [18, 22, -12],
    camTarget: [13, 4.5, -44.5],
  },
  {
    id: 'football',
    nameTh: 'สนามฟุตบอล',
    nameEn: 'Football Field',
    shortLabel: 'สนามฟุตบอล',
    zoneTh: 'โซนกลาง',
    color: '#16a34a',
    descriptionTh:
      'สนามหญ้าสีเขียวขนาดใหญ่ใจกลางโรงเรียน สำหรับเรียนพลศึกษา แข่งขันฟุตบอล และจัดกิจกรรมกีฬาสี',
    highlightsTh: ['สนามหญ้ามาตรฐานพร้อมเส้นสนาม', 'ประตูฟุตบอล 2 ฝั่ง', 'พื้นที่กิจกรรมกลางแจ้ง'],
    labelPos: [17, 7.2, -10],
    camPos: [42, 30, 14],
    camTarget: [16, 0.5, -10],
  },
  {
    id: 'stands',
    nameTh: 'สแตนด์เชียร์ 4 สี',
    nameEn: 'Cheer Stands',
    shortLabel: 'สแตนด์เชียร์',
    zoneTh: 'โซนกลาง (ข้างสนามบอล)',
    color: '#7c3aed',
    descriptionTh:
      'อัฒจันทร์เชียร์สีสันสดใส 4 สี ได้แก่ สีเหลือง สีเขียว สีฟ้า และสีม่วง ตั้งเรียงรายข้างสนามฟุตบอล',
    highlightsTh: ['สแตนด์เหลือง เขียว ฟ้า ม่วง', 'ติดขอบสนามฟุตบอลฝั่งตะวันตก', 'จุดเชียร์งานกีฬาสี'],
    labelPos: [-4.2, 10.5, -18],
    camPos: [20, 18, -4],
    camTarget: [-4.2, 2.5, -10],
  },
  {
    id: 'ruamjai',
    nameTh: 'อาคารรวมใจ',
    nameEn: 'Ruamjai Building',
    shortLabel: 'อาคารรวมใจ',
    zoneTh: 'โซนกลาง',
    color: '#0d9488',
    descriptionTh:
      'อาคารอเนกประสงค์ขนาดกะทัดรัดที่ตั้งอยู่ระหว่างสแตนด์เชียร์สีเขียวและสีฟ้า หันหน้าเข้าสู่สนามฟุตบอล',
    highlightsTh: ['ศูนย์รวมกิจกรรมนักเรียน', 'อยู่กึ่งกลางสแตนด์เชียร์', 'วิวติดสนามฟุตบอล'],
    labelPos: [-4.2, 8.8, -7.2],
    camPos: [14, 12, 6],
    camTarget: [-4.2, 2.2, -7.2],
  },
  {
    id: 'dome',
    nameTh: 'ลานโดม (หลังคาแดง)',
    nameEn: 'Dome Court',
    shortLabel: 'ลานโดมสีแดง',
    zoneTh: 'โซนกลาง-ใต้',
    color: '#dc2626',
    descriptionTh:
      'โดมอเนกประสงค์หลังคาโค้งสีแดงอิฐโดดเด่น ภายในเป็นสนามบาสเกตบอลและกีฬาในร่ม พร้อมไฟส่องสว่างตอนกลางคืน',
    highlightsTh: ['หลังคาโค้งสีแดงโปร่งแสง', 'สนามบาสเกตบอลมาตรฐาน', 'ไฟส่องสว่างยามค่ำคืน'],
    labelPos: [17, 13.5, 20.5],
    camPos: [42, 21, 38],
    camTarget: [17, 3, 20.5],
  },
  {
    id: 'flagpole',
    nameTh: 'เสาธงชาติ',
    nameEn: 'School Flagpole',
    shortLabel: 'เสาธง',
    zoneTh: 'หน้าตึก 2',
    color: '#2563eb',
    descriptionTh:
      'ลานเสาธงประจำโรงเรียนพร้อมแท่นพิธีหินอ่อนและธงชาติไทยโบกสะบัด ตั้งอยู่ด้านหน้าตึก 2 ถัดจากลานโดมสีแดง',
    highlightsTh: ['ธงไตรรงค์โบกสะบัด', 'ลานพิธีหน้าเสาธง', 'ตั้งอยู่หน้าตึก 2'],
    labelPos: [17, 15.8, 31.8],
    camPos: [30, 14, 44],
    camTarget: [17, 5.5, 31.8],
  },
  {
    id: 'building2',
    nameTh: 'ตึก 2',
    nameEn: 'Building 2',
    shortLabel: 'ตึก 2',
    zoneTh: 'โซนใต้ (หลังเสาธง)',
    color: '#c2410c',
    descriptionTh:
      'อาคารเรียนแนวยาวหลังคาสีส้มอิฐ ตั้งอยู่ด้านหลังเสาธงและลานโดม เอกลักษณ์ซุ้มทางเข้ากลางอาคารสวยงาม',
    highlightsTh: ['อาคารเรียนแนวยาว 3 ชั้น', 'หลังคากระเบื้องสีส้มอิฐ', 'ซุ้มทางเข้าหน้าตึก'],
    labelPos: [17, 14.5, 48],
    camPos: [26, 22, 74],
    camTarget: [17, 4.5, 48],
  },
  {
    id: 'building3',
    nameTh: 'ตึก 3',
    nameEn: 'Building 3',
    shortLabel: 'ตึก 3',
    zoneTh: 'โซนตะวันตก (ซ้ายล่าง)',
    color: '#eab308',
    descriptionTh:
      'อาคารเรียนสีเหลืองทองหลังใหญ่ที่สุดฝั่งตะวันตก พร้อมอาคารปีกข้างและลานจอดรถร่มรื่นตลอดแนว',
    highlightsTh: ['อาคารเรียนโทนสีเหลืองทอง', 'มีอาคารเชื่อมด้านข้าง', 'ติดลานจอดรถฝั่งตะวันตก'],
    labelPos: [-21, 15, 25],
    camPos: [8, 26, 42],
    camTarget: [-21, 4.5, 25],
  },
  {
    id: 'auditorium',
    nameTh: 'หอประชุม / โรงอาหารด้านใน',
    nameEn: 'Auditorium & Indoor Canteen',
    shortLabel: 'หอประชุม',
    zoneTh: 'โซนตะวันตก',
    color: '#0284c7',
    descriptionTh:
      'หอประชุมใหญ่และโรงอาหารด้านในสำหรับจัดพิธีการ ประชุมผู้ปกครอง และพักรับประทานอาหารกลางวัน',
    highlightsTh: ['โถงประชุมขนาดใหญ่', 'โรงอาหารด้านในติดเครื่องปรับอากาศ', 'ซุ้มทางเข้าด้านหน้า'],
    labelPos: [-29, 13.5, -8],
    camPos: [-2, 22, 10],
    camTarget: [-29, 4, -8],
  },
  {
    id: 'canteen',
    nameTh: 'โรงอาหารโซนนอก',
    nameEn: 'Outdoor Canteen',
    shortLabel: 'โรงอาหารโซนนอก',
    zoneTh: 'โซนตะวันตกตอนบน',
    color: '#0ea5e9',
    descriptionTh:
      'โรงอาหารเปิดโล่งอากาศถ่ายเทสะดวก พร้อมโต๊ะม้านั่งไม้หลายแถวและสวนหย่อมสระน้ำขนาดเล็กด้านข้าง',
    highlightsTh: ['พื้นที่รับประทานอาหารโปร่งสบาย', 'โต๊ะม้านั่งไม้รอบด้าน', 'ติดมุมสวนและสระน้ำ'],
    labelPos: [-28, 10.5, -23],
    camPos: [-4, 18, -8],
    camTarget: [-28, 2.5, -23],
  },
  {
    id: 'music',
    nameTh: 'อาคารวงโยธวาทิตและการงาน',
    nameEn: 'Music & Vocational Building',
    shortLabel: 'อาคารวงโยฯ',
    zoneTh: 'โซนตะวันตกเฉียงเหนือ',
    color: '#92400e',
    descriptionTh:
      'อาคารเรียน 2 ชั้นหลังคาสีน้ำตาลเทา สำหรับฝึกซ้อมวงโยธวาทิต ดนตรี และปฏิบัติการวิชาการงานอาชีพ',
    highlightsTh: ['ห้องซ้อมดนตรีและวงโยธวาทิต', 'ห้องปฏิบัติการการงานฯ', 'ศาลาทางเดินเชื่อมด้านข้าง'],
    labelPos: [-24, 12.2, -44],
    camPos: [-4, 19, -22],
    camTarget: [-24, 3.5, -44],
  },
  {
    id: 'parking',
    nameTh: 'ลานจอดรถ',
    nameEn: 'Parking Lot',
    shortLabel: 'ลานจอดรถ',
    zoneTh: 'โซนตะวันตก',
    color: '#64748b',
    descriptionTh:
      'พื้นที่จอดรถครูและบุคลากรบริเวณระหว่างหอประชุมและตึก 3 พร้อมโรงจอดรถมีหลังคาตลอดแนวฝั่งตะวันตก',
    highlightsTh: ['ช่องจอดรถยนต์เป็นระเบียบ', 'โรงจอดรถมีหลังคา', 'ต้นไม้ให้ร่มเงารอบลาน'],
    labelPos: [-31, 8.2, 5.5],
    camPos: [-6, 18, 22],
    camTarget: [-30, 1.5, 6],
  },
];
