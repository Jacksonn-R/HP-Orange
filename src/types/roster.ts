export type ShiftName = 'Manhã' | 'Tarde' | 'Noite 1' | 'Noite 2';
export type TeamName = 'OTM' | 'S.O.S' | 'SAMU' | 'FAM' | 'FAROL';
export type ExportFormat = 'PDF' | 'CSV' | 'PNG';
export type AppScreen = 'login' | 'overview' | 'board' | 'staff-form' | 'export';

export interface ShiftDefinition {
  name: ShiftName;
  hours: string;
}

export interface StaffMember {
  id: number;
  name: string;
  shift: ShiftName;
  team: TeamName;
  isLeader: boolean;
}

export const CREST_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCNiSQUUBzEFoKYBwYXE8Es_oemxEAKbLKV-afhg0JI3UD7MISSWWGcTToXT0SUU2XbILhSloo6NJtTCOsePfAqZmPYaqUJI7RJFJotCAIidU4u26WyCJN4C3_GP_af3tYMOUki5x7KYmcZ4wauqRJWPIom8Nyifg8sC4HptyXZyUqmGP4K78UQcT_8ufxPwj_hyQJc6WCiDWgs283Tz3wMK_G16AusgBz4MASFSSNdtT-xlMo6knAJbpaU';

export const SHIFTS: ShiftDefinition[] = [
  { name: 'Manhã', hours: '07:00 – 13:00' },
  { name: 'Tarde', hours: '13:00 – 19:00' },
  { name: 'Noite 1', hours: '19:00 – 01:00' },
  { name: 'Noite 2', hours: '01:00 – 07:00' },
];

export const TEAMS: TeamName[] = ['OTM', 'S.O.S', 'SAMU', 'FAM', 'FAROL'];

export const INITIAL_STAFF: StaffMember[] = [
  { id: 1, name: 'Dra. Camila Ferreira', shift: 'Manhã', team: 'SAMU', isLeader: true },
  { id: 2, name: 'Rafael Oliveira', shift: 'Manhã', team: 'OTM', isLeader: true },
  { id: 3, name: 'Juliana Mendes', shift: 'Manhã', team: 'S.O.S', isLeader: true },
  { id: 4, name: 'Dr. Bruno Almeida', shift: 'Manhã', team: 'SAMU', isLeader: false },
  { id: 5, name: 'Patrícia Nogueira', shift: 'Manhã', team: 'FAM', isLeader: true },
  { id: 6, name: 'Lucas Vasconcelos', shift: 'Manhã', team: 'FAROL', isLeader: true },
  { id: 7, name: 'Beatriz Cardoso', shift: 'Manhã', team: 'OTM', isLeader: false },
  { id: 8, name: 'Thiago Ribeiro', shift: 'Manhã', team: 'S.O.S', isLeader: false },

  { id: 9, name: 'Dr. Eduardo Santana', shift: 'Tarde', team: 'OTM', isLeader: true },
  { id: 10, name: 'Larissa Teixeira', shift: 'Tarde', team: 'SAMU', isLeader: true },
  { id: 11, name: 'Marcos Vinícius', shift: 'Tarde', team: 'S.O.S', isLeader: true },
  { id: 12, name: 'Fernanda Rocha', shift: 'Tarde', team: 'FAM', isLeader: true },
  { id: 13, name: 'Gabriel Pires', shift: 'Tarde', team: 'FAROL', isLeader: true },
  { id: 14, name: 'Renata Campos', shift: 'Tarde', team: 'FAM', isLeader: false },
  { id: 15, name: 'André Luiz Moraes', shift: 'Tarde', team: 'SAMU', isLeader: false },

  { id: 16, name: 'Dra. Helena Duarte', shift: 'Noite 1', team: 'OTM', isLeader: true },
  { id: 17, name: 'Felipe Azevedo', shift: 'Noite 1', team: 'SAMU', isLeader: true },
  { id: 18, name: 'Vanessa Lima', shift: 'Noite 1', team: 'S.O.S', isLeader: true },
  { id: 19, name: 'Gustavo Henrique', shift: 'Noite 1', team: 'FAROL', isLeader: true },
  { id: 20, name: 'Aline Martins', shift: 'Noite 1', team: 'FAM', isLeader: true },
  { id: 21, name: 'Rodrigo Barros', shift: 'Noite 1', team: 'S.O.S', isLeader: false },
  { id: 22, name: 'Carla Peixoto', shift: 'Noite 1', team: 'OTM', isLeader: false },

  { id: 23, name: 'Dr. Marcelo Bastos', shift: 'Noite 2', team: 'SAMU', isLeader: true },
  { id: 24, name: 'Tatiane Moreira', shift: 'Noite 2', team: 'OTM', isLeader: true },
  { id: 25, name: 'Diego Nascimento', shift: 'Noite 2', team: 'S.O.S', isLeader: true },
  { id: 26, name: 'Priscila Farias', shift: 'Noite 2', team: 'FAM', isLeader: true },
  { id: 27, name: 'Igor Cavalcanti', shift: 'Noite 2', team: 'FAROL', isLeader: true },
  { id: 28, name: 'Simone Guimarães', shift: 'Noite 2', team: 'SAMU', isLeader: false },
];

export function resolveTeamLeader(members: StaffMember[]): StaffMember | undefined {
  return members.find((m) => m.isLeader) || members[0];
}
