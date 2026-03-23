import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, Modal, TextInput, Alert, StyleSheet, TouchableOpacity } from 'react-native';
import { supabase } from '@/lib/supabase';
import { Siswa } from '@/types/siswa';

export default function SiswaScreen() {
  const [siswa, setSiswa] = useState<Siswa[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [nama, setNama] = useState('');
  const [kelas, setKelas] = useState('');

  useEffect(() => {
    fetchSiswa();
  }, []);

  const fetchSiswa = async () => {
    const { data, error } = await supabase
      .from('siswa')
      .select('*')
      .order('nama', { ascending: true });
    
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setSiswa(data);
    }
  };

  const handleSave = async () => {
    if (!nama || !kelas) {
      Alert.alert("Error", "Nama dan Kelas harus diisi");
      return;
    }

    const payload = { nama, kelas };

    let error;
    if (selectedId) {
      const { error: err } = await supabase.from('siswa').update(payload).eq('id', selectedId);
      error = err;
    } else {
      const { error: err } = await supabase.from('siswa').insert([payload]);
      error = err;
    }

    if (error) {
      Alert.alert("Gagal menyimpan", error.message);
    } else {
      setModalVisible(false);
      resetForm();
      fetchSiswa();
    }
  };

  const handleDelete = async (id: number) => {
    Alert.alert("Hapus Siswa", "Menghapus siswa juga akan menghapus/mempengaruhi data kehadiran mereka. Lanjutkan?", [
      { text: "Batal" },
      { text: "Hapus", style: 'destructive', onPress: async () => {
          const { error } = await supabase.from('siswa').delete().eq('id', id);
          if (error) Alert.alert("Error", "Gagal menghapus data");
          else fetchSiswa();
      }}
    ]);
  };

  const openEdit = (item: Siswa) => {
    setSelectedId(item.id);
    setNama(item.nama ?? '');
    setKelas(item.kelas ?? '');
    setModalVisible(true);
  };

  const resetForm = () => {
    setSelectedId(null);
    setNama('');
    setKelas('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Daftar Siswa</Text>
      <TouchableOpacity style={styles.addButton} onPress={() => { resetForm(); setModalVisible(true); }}>
        <Text style={styles.addButtonText}>+ Tambah Siswa Baru</Text>
      </TouchableOpacity>

      <FlatList
        data={siswa}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.name}>{item.nama}</Text>
              <Text style={styles.subText}>Kelas: {item.kelas}</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => openEdit(item)}>
                <Text style={styles.editBtn}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)}>
                <Text style={styles.deleteBtn}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={modalVisible} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedId ? 'Edit Data Siswa' : 'Tambah Siswa'}</Text>
            
            <Text style={styles.label}>Nama Lengkap:</Text>
            <TextInput 
              style={styles.input} 
              value={nama} 
              onChangeText={setNama} 
              placeholder="Masukkan nama..."
            />

            <Text style={styles.label}>Kelas:</Text>
            <TextInput 
              style={styles.input} 
              value={kelas} 
              onChangeText={setKelas} 
              placeholder="Contoh: XII-IPA-1"
            />

            <View style={styles.buttonGroup}>
              <TouchableOpacity style={[styles.btn, styles.btnSave]} onPress={handleSave}>
                <Text style={styles.btnText}>Simpan</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnCancel]} onPress={() => setModalVisible(false)}>
                <Text style={styles.btnText}>Batal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#333' },
  addButton: { backgroundColor: '#007bff', padding: 12, borderRadius: 8, marginBottom: 20, alignItems: 'center' },
  addButtonText: { color: '#fff', fontWeight: 'bold' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', elevation: 2 },
  name: { fontWeight: 'bold', fontSize: 18, color: '#2c3e50' },
  subText: { color: '#7f8c8d', marginTop: 4 },
  actions: { flexDirection: 'row', alignItems: 'center' },
  editBtn: { color: '#007bff', marginRight: 15, fontWeight: '600' },
  deleteBtn: { color: '#dc3545', fontWeight: '600' },
  modalOverlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.4)', padding: 20 },
  modalContent: { backgroundColor: 'white', borderRadius: 15, padding: 20, shadowOpacity: 0.25 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  label: { marginBottom: 5, fontWeight: '500' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 8, marginBottom: 15 },
  buttonGroup: { marginTop: 10 },
  btn: { padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
  btnSave: { backgroundColor: '#007bff' },
  btnCancel: { backgroundColor: '#6c757d' },
  btnText: { color: '#fff', fontWeight: 'bold' }
});