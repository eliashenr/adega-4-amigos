export const STORE = {
  name: 'Adega 4 Amigos',
  street: 'Rua João Benedito Mena, 206',
  address: 'Rua João Benedito Mena, 206 - Vila Amato',
  city: 'Sorocaba',
  state: 'SP',
  cep: '18087-655',
  phone: '(15) 99656-1845',
  whatsapp: '5515996561845',
  coords: { lat: -23.4483259, lng: -47.3832109 },
  minOrder: 30.00,
  freeDeliveryAbove: 150.00,
  // days: 0 = domingo ... 6 = sabado. '24:00' = meia-noite.
  hours: [
    { label: 'Segunda', days: [1], open: null, close: null },
    { label: 'Terça e quarta', days: [2, 3], open: '12:00', close: '23:00' },
    { label: 'Quinta', days: [4], open: '12:00', close: '24:00' },
    { label: 'Sexta e sábado', days: [5, 6], open: '10:00', close: '24:00' },
    { label: 'Domingo', days: [0], open: '10:00', close: '23:00' },
  ],
  deliveryFees: [
    { area: 'Vila Amato', fee: 5.00 },
    { area: 'Aparecidinha, Nikkey e Jd. Josane', fee: 8.00 },
    { area: 'Granja Olga', fee: 10.00 },
  ],
} as const;
