export interface PolicySectionData {
  id: string;
  title: string;
  icon: string;
  content: string[];
}

export interface PolicyDocument {
  id: 'privacy' | 'refund' | 'terms';
  title: string;
  shortTitle: string;
  subtitle: string;
  icon: string;
  accent: string;
  lastUpdated: string;
  sections: PolicySectionData[];
}

export interface LegalContactInfo {
  company: string;
  website: string;
  websiteDisplay: string;
  email: string;
  phone: string;
  phoneDisplay: string;
}
