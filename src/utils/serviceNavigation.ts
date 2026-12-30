import { showToast } from '@/components/common/AppToast';
import type { ServiceItem } from '@/types/home';

type NavigateFn = {
  navigate: (name: string, params?: Record<string, unknown>) => void;
};

/**
 * Shared navigation for Home Popular Services + Services screen.
 * Returns true if a route was handled.
 */
export const navigateToService = (
  navigation: NavigateFn,
  item: ServiceItem,
): boolean => {
  if (item.isEnabled === false || item.locked === true) {
    showToast('Coming Soon', 'info');
    return true;
  }

  switch (item.id) {
    case 'dmt':
      navigation.navigate('Dmt');
      return true;
    case 'wallet-transfer':
      navigation.navigate('WalletTransfer');
      return true;
    case 'dmt2':
    case 'xpress-dmt':
      navigation.navigate('Dmt2');
      return true;
    case 'dmt3':
      navigation.navigate('Dmt3');
      return true;
    case 'aeps-nsdl':
      navigation.navigate('Aeps', { provider: 'nsdl' });
      return true;
    case 'aeps-icici':
      navigation.navigate('Aeps', { provider: 'icici' });
      return true;
    case 'upi-atm':
      navigation.navigate('Aeps', {
        provider: 'nsdl',
        initialScreen: 'UpiAtmMobile',
      });
      return true;
    case 'aadhaar-pay':
      navigation.navigate('Aeps', {
        provider: 'nsdl',
        initialService: 'aadhaar_pay',
      });
      return true;
    case 'cash-deposit':
      navigation.navigate('Aeps', {
        provider: 'nsdl',
        initialService: 'cash_deposit',
      });
      return true;
    case 'mini-statement':
      navigation.navigate('Aeps', {
        provider: 'nsdl',
        initialService: 'mini_statement',
      });
      return true;
    case 'balance-enquiry':
      navigation.navigate('Aeps', {
        provider: 'nsdl',
        initialService: 'balance_enquiry',
      });
      return true;
    case 'fund-request':
      navigation.navigate('FundRequest');
      return true;
    case 'commission-wallet':
      navigation.navigate('CommissionWallet');
      return true;
    case 'transaction-status':
    case 'passbook':
      navigation.navigate('History');
      return true;
    default:
      return false;
  }
};
