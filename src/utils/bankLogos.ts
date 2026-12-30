import type { FC } from 'react';
import type { SvgProps } from 'react-native-svg';
import ApbLogo from '@/assets/images/indian-bank/apb.svg';
import AusfbLogo from '@/assets/images/indian-bank/ausfb.svg';
import AxisLogo from '@/assets/images/indian-bank/axis.svg';
import BandhanLogo from '@/assets/images/indian-bank/bandhan.svg';
import BobLogo from '@/assets/images/indian-bank/bob.svg';
import BoiLogo from '@/assets/images/indian-bank/boi.svg';
import BomLogo from '@/assets/images/indian-bank/bom.svg';
import CanaraLogo from '@/assets/images/indian-bank/canara.svg';
import CbiLogo from '@/assets/images/indian-bank/cbi.svg';
import CityLogo from '@/assets/images/indian-bank/city.svg';
import CsbLogo from '@/assets/images/indian-bank/csb.svg';
import CubLogo from '@/assets/images/indian-bank/cub.svg';
import DcbLogo from '@/assets/images/indian-bank/dcb.svg';
import DhanlaxmiLogo from '@/assets/images/indian-bank/dhanlaxmi.svg';
import EsafLogo from '@/assets/images/indian-bank/esaf.svg';
import FederalLogo from '@/assets/images/indian-bank/federal.svg';
import FinoLogo from '@/assets/images/indian-bank/fino.svg';
import HdfcLogo from '@/assets/images/indian-bank/hdfc.svg';
import IciciLogo from '@/assets/images/indian-bank/icici.svg';
import IdbiLogo from '@/assets/images/indian-bank/idbi.svg';
import IdfcLogo from '@/assets/images/indian-bank/idfc.svg';
import IndianLogo from '@/assets/images/indian-bank/indian.svg';
import IndiapostLogo from '@/assets/images/indian-bank/indiapost.svg';
import IndusLogo from '@/assets/images/indian-bank/indus.svg';
import IobLogo from '@/assets/images/indian-bank/iob.svg';
import JioLogo from '@/assets/images/indian-bank/jio.svg';
import JnkLogo from '@/assets/images/indian-bank/jnk.svg';
import KarnatakaLogo from '@/assets/images/indian-bank/karnataka.svg';
import KotakLogo from '@/assets/images/indian-bank/kotak.svg';
import KvbLogo from '@/assets/images/indian-bank/kvb.svg';
import NtbLogo from '@/assets/images/indian-bank/ntb.svg';
import PaytmLogo from '@/assets/images/indian-bank/paytm.svg';
import PnbLogo from '@/assets/images/indian-bank/pnb.svg';
import PsbLogo from '@/assets/images/indian-bank/psb.svg';
import RblLogo from '@/assets/images/indian-bank/rbl.svg';
import SbiLogo from '@/assets/images/indian-bank/sbi.svg';
import SibLogo from '@/assets/images/indian-bank/sib.svg';
import TmbLogo from '@/assets/images/indian-bank/tmb.svg';
import UbiLogo from '@/assets/images/indian-bank/ubi.svg';
import UcoLogo from '@/assets/images/indian-bank/uco.svg';
import UjjivanLogo from '@/assets/images/indian-bank/ujjivan.svg';
import YesLogo from '@/assets/images/indian-bank/yes.svg';

export type BankLogoComponent = FC<SvgProps>;

/** IFSC first-4 → local indian-bank SVG */
const IFSC_LOGO_MAP: Record<string, BankLogoComponent> = {
  AIRP: ApbLogo,
  AUBL: AusfbLogo,
  UTIB: AxisLogo,
  BDBL: BandhanLogo,
  BARB: BobLogo,
  BKID: BoiLogo,
  MAHB: BomLogo,
  CNRB: CanaraLogo,
  CBIN: CbiLogo,
  CCBI: CityLogo,
  CSBK: CsbLogo,
  CIUB: CubLogo,
  DCBL: DcbLogo,
  DLXB: DhanlaxmiLogo,
  ESAF: EsafLogo,
  FDRL: FederalLogo,
  FINO: FinoLogo,
  HDFC: HdfcLogo,
  ICIC: IciciLogo,
  IBKL: IdbiLogo,
  IDFB: IdfcLogo,
  IDIB: IndianLogo,
  IPOS: IndiapostLogo,
  INDB: IndusLogo,
  IOBA: IobLogo,
  JIOP: JioLogo,
  JAKA: JnkLogo,
  KARB: KarnatakaLogo,
  KKBK: KotakLogo,
  KVBL: KvbLogo,
  NSPB: NtbLogo,
  PYTM: PaytmLogo,
  PUNB: PnbLogo,
  PSIB: PsbLogo,
  RATN: RblLogo,
  SBIN: SbiLogo,
  SIBL: SibLogo,
  TMBL: TmbLogo,
  UBIN: UbiLogo,
  UCBA: UcoLogo,
  UJVN: UjjivanLogo,
  YESB: YesLogo,
  IPPB: IndiapostLogo,
  NTBL: NtbLogo,
  CITI: CityLogo,
};

const NAME_HINTS: Array<{ match: RegExp; logo: BankLogoComponent }> = [
  { match: /india\s*post|ippb|postal/i, logo: IndiapostLogo },
  { match: /indian\s*overseas|\biob\b/i, logo: IobLogo },
  { match: /bank\s*of\s*india|\bboi\b/i, logo: BoiLogo },
  { match: /indian\s*bank|\bidib\b/i, logo: IndianLogo },
  { match: /state\s*bank|\bsbi\b/i, logo: SbiLogo },
  { match: /punjab\s*national|\bpnb\b/i, logo: PnbLogo },
  { match: /punjab\s*(&|and)?\s*sind|\bpsb\b/i, logo: PsbLogo },
  { match: /bank\s*of\s*baroda|\bbob\b/i, logo: BobLogo },
  { match: /bank\s*of\s*maharashtra|\bbom\b/i, logo: BomLogo },
  { match: /central\s*bank|\bcbi\b/i, logo: CbiLogo },
  { match: /union\s*bank|\bubi\b/i, logo: UbiLogo },
  { match: /city\s*union|\bcub\b/i, logo: CubLogo },
  { match: /south\s*indian|\bsib\b/i, logo: SibLogo },
  { match: /au\s*small|\bausf|\baubl\b/i, logo: AusfbLogo },
  { match: /airtel/i, logo: ApbLogo },
  { match: /hdfc/i, logo: HdfcLogo },
  { match: /icici/i, logo: IciciLogo },
  { match: /axis/i, logo: AxisLogo },
  { match: /kotak/i, logo: KotakLogo },
  { match: /canara/i, logo: CanaraLogo },
  { match: /yes\s*bank|\byesb\b|^yes$/i, logo: YesLogo },
  { match: /idfc/i, logo: IdfcLogo },
  { match: /indus/i, logo: IndusLogo },
  { match: /federal/i, logo: FederalLogo },
  { match: /\buco\b/i, logo: UcoLogo },
  { match: /\brbl\b|ratnakar/i, logo: RblLogo },
  { match: /bandhan/i, logo: BandhanLogo },
  { match: /idbi/i, logo: IdbiLogo },
  { match: /karur|\bkvb\b/i, logo: KvbLogo },
  { match: /tamilnad|\btmb\b/i, logo: TmbLogo },
  { match: /\bdcb\b|development credit/i, logo: DcbLogo },
  { match: /ujjivan/i, logo: UjjivanLogo },
  { match: /paytm/i, logo: PaytmLogo },
  { match: /karnataka/i, logo: KarnatakaLogo },
  { match: /jammu|kashmir|j\s*&\s*k|\bjnk\b|\bjaka\b/i, logo: JnkLogo },
  { match: /\bjio\b/i, logo: JioLogo },
  { match: /fino/i, logo: FinoLogo },
  { match: /esaf/i, logo: EsafLogo },
  { match: /dhanlaxmi|dhanalakshmi/i, logo: DhanlaxmiLogo },
  { match: /\bcsb\b|catholic/i, logo: CsbLogo },
  { match: /nainital|\bntb\b|\bntbl\b/i, logo: NtbLogo },
  { match: /nsdl|navi\s*payment|\bnspb\b/i, logo: NtbLogo },
  { match: /citi\s*bank|\bciti\b/i, logo: CityLogo },
];

export const resolveBankLogo = (
  ifsc?: string | null,
  bankName?: string | null,
): BankLogoComponent | null => {
  const prefix = (ifsc || '').trim().toUpperCase().slice(0, 4);
  if (/^[A-Z]{4}$/.test(prefix) && IFSC_LOGO_MAP[prefix]) {
    return IFSC_LOGO_MAP[prefix];
  }
  const name = bankName || '';
  for (const item of NAME_HINTS) {
    if (item.match.test(name)) {
      return item.logo;
    }
  }
  return null;
};

export const bankShortFromIfsc = (ifsc?: string | null): string => {
  const prefix = (ifsc || '').trim().toUpperCase().slice(0, 4);
  if (/^[A-Z]{4}$/.test(prefix)) {
    return prefix;
  }
  return 'BANK';
};

export const bankInitialsFromName = (bankName?: string | null): string => {
  const words = (bankName || '')
    .replace(/[^A-Za-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) {
    return 'BANK';
  }
  if (words.length === 1) {
    return words[0].slice(0, 4).toUpperCase();
  }
  return words
    .slice(0, 3)
    .map(word => word[0])
    .join('')
    .toUpperCase();
};
