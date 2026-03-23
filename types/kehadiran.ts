import { Siswa } from "./siswa";

export type StatusKehadiran = 'hadir' | 'izin'  | 'alpha';

export interface Kehadiran {
  id: number;
  created_at: string;
  id_siswa: number | null;
  status: StatusKehadiran | null;
  siswa?: Siswa; 
}

export interface CreateKehadiranPayload {
  id_siswa: number;
  status: StatusKehadiran;
}