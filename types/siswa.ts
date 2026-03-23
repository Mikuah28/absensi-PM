export interface Siswa {
  id: number; 
  nama: string | null;
  kelas: string | null;
  created_at: string; 
}   

export interface CreateSiswaPayload {
  nama: string;
  kelas: string;
}