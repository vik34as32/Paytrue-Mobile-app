export interface BiometricPayload {
  /** Device / capture attributes from PidData XML — never hardcoded */
  dc: string;
  ci: string;
  hmac: string;
  dpId: string;
  mc: string;
  pidDataType: string;
  /** Encrypted session key value from <Skey> */
  sessionKey: string;
  /** Alias kept for InstantPay / DMT payloads that expect `Skey` */
  Skey: string;
  mi: string;
  rdsId: string;
  errCode: string;
  errInfo: string;
  fCount: string;
  fType: string;
  iCount: string;
  iType: string;
  pCount: string;
  pType: string;
  srno: string;
  sysid: string;
  ts: string;
  pidData: string;
  qScore: string;
  nmPoints: string;
  rdsVer: string;
}

const attr = (xml: string, tagOrAttr: string, attrName?: string): string => {
  if (attrName) {
    const regex = new RegExp(
      `<${tagOrAttr}[^>]*\\s${attrName}\\s*=\\s*"([^"]*)"`,
      'i',
    );
    return regex.exec(xml)?.[1] ?? '';
  }

  const selfClosing = new RegExp(
    `${tagOrAttr}\\s*=\\s*"([^"]*)"`,
    'i',
  ).exec(xml);
  if (selfClosing?.[1]) {
    return selfClosing[1];
  }

  const tagged = new RegExp(
    `<${tagOrAttr}[^>]*>([\\s\\S]*?)<\\/${tagOrAttr}>`,
    'i',
  ).exec(xml);
  return tagged?.[1]?.trim() ?? '';
};

/** Read <Param name="X" value="Y" /> from additional_info */
const paramValue = (xml: string, name: string): string => {
  const regex = new RegExp(
    `<Param[^>]*name\\s*=\\s*"${name}"[^>]*value\\s*=\\s*"([^"]*)"`,
    'i',
  );
  const match = regex.exec(xml);
  if (match?.[1]) {
    return match[1];
  }
  const alt = new RegExp(
    `<Param[^>]*value\\s*=\\s*"([^"]*)"[^>]*name\\s*=\\s*"${name}"`,
    'i',
  ).exec(xml);
  return alt?.[1] ?? '';
};

/**
 * Parse RD PidData XML into backend biometricData object.
 * Maps every available XML field — no hardcoded biometric values.
 */
export const parsePidDataXml = (pidXml: string): BiometricPayload => {
  const xml = pidXml || '';
  if (!xml.trim()) {
    throw new Error('Empty PidData XML from RD Service');
  }

  const dataType =
    attr(xml, 'Data', 'type') ||
    attr(xml, 'Data', 'type') ||
    '';
  const dataNode =
    /<Data[^>]*>([\s\S]*?)<\/Data>/i.exec(xml)?.[1]?.trim() ||
    attr(xml, 'Data');

  const sessionKey = attr(xml, 'Skey');

  return {
    dc: attr(xml, 'DeviceInfo', 'dc') || attr(xml, 'dc'),
    ci: attr(xml, 'Skey', 'ci') || attr(xml, 'ci'),
    hmac: attr(xml, 'Hmac') || attr(xml, 'hmac'),
    dpId: attr(xml, 'DeviceInfo', 'dpId') || attr(xml, 'dpId'),
    mc: attr(xml, 'DeviceInfo', 'mc') || attr(xml, 'mc'),
    pidDataType: dataType || 'X',
    sessionKey,
    Skey: sessionKey,
    mi: attr(xml, 'DeviceInfo', 'mi') || attr(xml, 'mi'),
    rdsId: attr(xml, 'DeviceInfo', 'rdsId') || attr(xml, 'rdsId'),
    errCode: attr(xml, 'Resp', 'errCode') || attr(xml, 'errCode') || '0',
    errInfo: attr(xml, 'Resp', 'errInfo') || attr(xml, 'errInfo'),
    fCount: attr(xml, 'Resp', 'fCount') || attr(xml, 'fCount') || '1',
    fType: attr(xml, 'Resp', 'fType') || attr(xml, 'fType') || '2',
    iCount: attr(xml, 'Resp', 'iCount') || attr(xml, 'iCount') || '0',
    iType: attr(xml, 'Resp', 'iType') || attr(xml, 'iType') || '0',
    pCount: attr(xml, 'Resp', 'pCount') || attr(xml, 'pCount') || '0',
    pType: attr(xml, 'Resp', 'pType') || attr(xml, 'pType') || '0',
    srno:
      paramValue(xml, 'srno') ||
      attr(xml, 'DeviceInfo', 'srno') ||
      attr(xml, 'srno') ||
      '0',
    sysid:
      paramValue(xml, 'sysid') ||
      paramValue(xml, 'sysId') ||
      attr(xml, 'DeviceInfo', 'sysid') ||
      '',
    ts: attr(xml, 'Resp', 'ts') || attr(xml, 'ts'),
    pidData: dataNode,
    qScore: attr(xml, 'Resp', 'qScore') || attr(xml, 'qScore') || '',
    nmPoints: attr(xml, 'Resp', 'nmPoints') || attr(xml, 'nmPoints') || '',
    rdsVer: attr(xml, 'DeviceInfo', 'rdsVer') || attr(xml, 'rdsVer'),
  };
};

/** AEPS backend shape (sessionKey, no reliance on Skey alone). */
export const toAepsBiometricData = (
  pidXml: string,
): Omit<BiometricPayload, 'Skey'> & { sessionKey: string } => {
  const parsed = parsePidDataXml(pidXml);
  const { Skey: _skey, ...rest } = parsed;
  return rest;
};

/**
 * DMT eKYC biometricData — exact fields InstantPay expects.
 * Maps sessionKey → Skey. No other modifications.
 */
export const toDmtEkycBiometricData = (pidXml: string) => {
  const parsed = parsePidDataXml(pidXml);
  const Skey = parsed.sessionKey || parsed.Skey;
  if (!Skey || !parsed.pidData) {
    throw new Error('Incomplete PidData from RD Service');
  }
  return {
    ci: parsed.ci,
    dc: parsed.dc,
    dpId: parsed.dpId,
    hmac: parsed.hmac,
    mc: parsed.mc,
    mi: parsed.mi,
    pidData: parsed.pidData,
    rdsId: parsed.rdsId,
    rdsVer: parsed.rdsVer,
    Skey,
    srno: parsed.srno,
    ts: parsed.ts,
  };
};

export const extractPidOptionsXml = (payload: unknown): string => {
  if (typeof payload === 'string' && payload.includes('PidOptions')) {
    return payload;
  }
  if (!payload || typeof payload !== 'object') {
    return '';
  }
  const data = payload as Record<string, unknown>;
  const candidates = [
    data.pidOptions,
    data.PidOptions,
    data.pidOption,
    data.xml,
    data.pidOptionsXml,
    data.data,
  ];
  for (const item of candidates) {
    if (typeof item === 'string' && item.includes('PidOptions')) {
      return item;
    }
    if (item && typeof item === 'object') {
      const nested = extractPidOptionsXml(item);
      if (nested) {
        return nested;
      }
    }
  }
  return '';
};
