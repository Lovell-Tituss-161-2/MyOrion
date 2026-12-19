import assert from 'node:assert/strict';
import test from 'node:test';
import { LUC_THAP_HOA_GIAP, tinhCanChi } from '../data/tuvi-tables';
import { getLuanGiai } from './tuviEngine';

test('LUC_THAP_HOA_GIAP contains all 60 unique traditional pairs', () => {
  const keys = Object.keys(LUC_THAP_HOA_GIAP);
  assert.equal(keys.length, 60);
  assert.equal(LUC_THAP_HOA_GIAP['Bính Tuất'].napAm, 'Ốc Thượng Thổ');
  assert.equal(LUC_THAP_HOA_GIAP['Đinh Hợi'].napAm, 'Ốc Thượng Thổ');
  assert.equal(LUC_THAP_HOA_GIAP['Đinh Mùi'].napAm, 'Thiên Hà Thủy');
  assert.equal(LUC_THAP_HOA_GIAP['Đinh Mùi'].menh, 'Thủy');
});

test('Traditional verification cases: 1982, 1994, 2000 (+ 1989, 1998, 1995, 1991)', () => {
  const samples = [
    {
      label: '1982 (sau Tết)',
      date: new Date(1982, 5, 15),
      expectedCanChi: 'Nhâm Tuất',
      expectedNapAm: 'Đại Hải Thủy',
      expectedMenh: 'Thủy',
      expectedRelation: 'binh-hoa',
      expectedDiaChi: 'tu-hanh-xung',
    },
    {
      label: '1994 (sau Tết)',
      date: new Date(1994, 5, 15),
      expectedCanChi: 'Giáp Tuất',
      expectedNapAm: 'Sơn Đầu Hỏa',
      expectedMenh: 'Hỏa',
      expectedRelation: 'khac-nhap',
      expectedDiaChi: 'tu-hanh-xung',
    },
    {
      label: '2000 (sau Tết)',
      date: new Date(2000, 4, 15),
      expectedCanChi: 'Canh Thìn',
      expectedNapAm: 'Bạch Lạp Kim',
      expectedMenh: 'Kim',
      expectedRelation: 'sinh-xuat',
      expectedDiaChi: 'tu-hanh-xung',
    },
    {
      label: '1989 (sau Tết - được sinh)',
      date: new Date(1989, 6, 10),
      expectedCanChi: 'Kỷ Tỵ',
      expectedNapAm: 'Đại Lâm Mộc',
      expectedMenh: 'Mộc',
      expectedRelation: 'duoc-sinh',
      expectedDiaChi: 'binh-thuong',
    },
    {
      label: '1998 (sau Tết - khắc xuất)',
      date: new Date(1998, 7, 20),
      expectedCanChi: 'Mậu Dần',
      expectedNapAm: 'Thành Đầu Thổ',
      expectedMenh: 'Thổ',
      expectedRelation: 'khac-xuat',
      expectedDiaChi: 'binh-thuong',
    },
    {
      label: '1995 (sau Tết - tam hợp Hợi)',
      date: new Date(1995, 5, 1),
      expectedCanChi: 'Ất Hợi',
      expectedNapAm: 'Sơn Đầu Hỏa',
      expectedMenh: 'Hỏa',
      expectedRelation: 'khac-nhap',
      expectedDiaChi: 'tam-hop',
    },
    {
      label: '1991 (sau Tết - bản mệnh Mùi)',
      date: new Date(1991, 5, 1),
      expectedCanChi: 'Tân Mùi',
      expectedNapAm: 'Lộ Bàng Thổ',
      expectedMenh: 'Thổ',
      expectedRelation: 'khac-xuat',
      expectedDiaChi: 'ban-menh',
    },
  ] as const;

  for (const s of samples) {
    const result = getLuanGiai(s.date, { hoTen: 'Khách thử nghiệm' });
    assert.equal(result.canChi, s.expectedCanChi, s.label);
    assert.equal(result.napAm, s.expectedNapAm, s.label);
    assert.equal(result.menh, s.expectedMenh, s.label);
    assert.equal(result.quanHeNguHanh, s.expectedRelation, s.label);
    assert.equal(result.quanHeDiaChi, s.expectedDiaChi, s.label);
    assert.equal(result.thangThuanLoi.length, 3, s.label);

    console.log(
      `\n[${s.label}] ${result.canChi} · ${result.napAm} (${result.menh})\n` +
        `  Ngũ hành 2027: ${result.quanHeNguHanhLabel} (${result.quanHeNguHanh})\n` +
        `  Địa chi 2027:  ${result.quanHeDiaChiLabel}\n` +
        `  Tháng đẹp:     ${result.thangThuanLoi.map((m) => `T${m.thangAm}(${m.chiThang}-${m.loai})`).join(', ')}\n` +
        `  Màu hợp mệnh:  ${result.mauSacHopMenh.ten}`
    );
  }
});

test('tinhCanChi handles pre-Tet lunar year rollover accurately', () => {
  // 2000 Tet was 2000-02-05 -> born 2000-01-20 is lunar year 1999 (Kỷ Mão)
  const preTet2000 = getLuanGiai(new Date(2000, 0, 20));
  assert.deepEqual(tinhCanChi(1999), { can: 'Kỷ', chi: 'Mão', canChi: 'Kỷ Mão' });
  assert.equal(preTet2000.namAmLich, 1999);
  assert.equal(preTet2000.canChi, 'Kỷ Mão');
  assert.equal(preTet2000.napAm, 'Thành Đầu Thổ');
});
