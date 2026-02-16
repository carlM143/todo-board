import { format, differenceInDays, isPast, isToday, isTomorrow } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '';
  return format(new Date(date), 'MMM dd, yyyy');
};

export const formatDateTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'MMM dd, yyyy HH:mm');
};

export const isExpiringSoon = (expiryDate) => {
  if (!expiryDate) return false;
  
  const daysUntilExpiry = differenceInDays(new Date(expiryDate), new Date());
  return daysUntilExpiry <= 3 && daysUntilExpiry >= 0;
};

export const isExpired = (expiryDate) => {
  if (!expiryDate) return false;
  return isPast(new Date(expiryDate)) && !isToday(new Date(expiryDate));
};

export const getExpiryStatus = (expiryDate) => {
  if (!expiryDate) return null;
  
  const date = new Date(expiryDate);
  
  if (isExpired(expiryDate)) {
    return { status: 'expired', message: 'Expired', color: 'text-red-600 bg-red-50' };
  }
  
  if (isToday(date)) {
    return { status: 'today', message: 'Due today', color: 'text-orange-600 bg-orange-50' };
  }
  
  if (isTomorrow(date)) {
    return { status: 'tomorrow', message: 'Due tomorrow', color: 'text-yellow-600 bg-yellow-50' };
  }
  
  if (isExpiringSoon(expiryDate)) {
    const daysLeft = differenceInDays(date, new Date());
    return { 
      status: 'soon', 
      message: `${daysLeft} days left`, 
      color: 'text-yellow-600 bg-yellow-50' 
    };
  }
  
  return null;
};