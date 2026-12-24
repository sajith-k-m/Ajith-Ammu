export interface InviteConfig {
  mapsUrl: string;
  receptionMapsUrl: string;
  whatsappRsvpUrl: string;
  musicEnabled: boolean;
  weddingDateISO: string;
  receptionDateISO: string;
  /**
   * Optional direct WhatsApp number for RSVP (international format without + or spaces, e.g. '919876543210').
   * If left blank, WhatsApp will open with contact picker.
   */
  whatsappPhoneNumber?: string;
  /**
   * Optional Google Sheets Web App / Formspree / API webhook URL to automatically store RSVP submissions.
   */
  rsvpEndpointUrl?: string;
}

export const INVITE_CONFIG: InviteConfig = {
  mapsUrl: 'https://maps.google.com/?q=St+Pauls+Auditorium+Puthoor+Kottarakkara',
  receptionMapsUrl: 'https://maps.app.goo.gl/BhGnrygvAvL6khhC9',
  whatsappRsvpUrl: 'https://wa.me/?text=Congratulations%20Ajith%20and%20Ammu!%20Delighted%20to%20attend.',
  whatsappPhoneNumber: '', // Fill with bride/groom WhatsApp number e.g. '91XXXXXXXXXX'
  rsvpEndpointUrl: '',     // Fill with Google Sheet / Webhook URL if automatic online logging is desired
  musicEnabled: true,
  weddingDateISO: '2027-04-04T10:15:00+05:30',
  receptionDateISO: '2027-04-07T00:00:00+05:30',
};
