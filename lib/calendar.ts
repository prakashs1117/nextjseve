import { createEvents, EventAttributes } from 'ics';

interface GenerateICSParams {
  title: string;
  description: string;
  startTime: Date;
  endTime: Date;
  venue: string;
  latitude?: number;
  longitude?: number;
}

export function generateICS(params: GenerateICSParams): string | null {
  const { title, description, startTime, endTime, venue, latitude, longitude } = params;

  const event: EventAttributes = {
    start: [
      startTime.getFullYear(),
      startTime.getMonth() + 1,
      startTime.getDate(),
      startTime.getHours(),
      startTime.getMinutes(),
    ],
    end: [
      endTime.getFullYear(),
      endTime.getMonth() + 1,
      endTime.getDate(),
      endTime.getHours(),
      endTime.getMinutes(),
    ],
    title,
    description,
    location: venue,
    status: 'CONFIRMED',
    busyStatus: 'BUSY',
    geo: latitude && longitude ? { lat: latitude, lon: longitude } : undefined,
  };

  const { error, value } = createEvents([event]);

  if (error) {
    console.error('Error creating ICS:', error);
    return null;
  }

  return value || null;
}

interface GenerateGoogleCalendarLinkParams {
  title: string;
  description: string;
  startTime: Date;
  endTime: Date;
  venue: string;
}

export function generateGoogleCalendarLink(params: GenerateGoogleCalendarLinkParams): string {
  const { title, description, startTime, endTime, venue } = params;

  const formatDate = (date: Date) => {
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  };

  const dates = `${formatDate(startTime)}/${formatDate(endTime)}`;

  const baseUrl = 'https://calendar.google.com/calendar/render';
  const params_obj = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: dates,
    details: description,
    location: venue,
  });

  return `${baseUrl}?${params_obj.toString()}`;
}
