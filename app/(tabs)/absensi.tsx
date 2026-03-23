import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, Modal, TextInput, Alert, StyleSheet, TouchableOpacity } from 'react-native';
import { supabase } from '@/lib/supabase';
import { Picker } from '@react-native-picker/picker';
import { Kehadiran } from '@/types/kehadiran';
import { Siswa } from '@/types/siswa';

export default function KehadiranScreen() {
    const [kehadiran, setKehadiran] = useState<Kehadiran[]>([]);
    const [siswa, setSiswa] = useState<Siswa[]>([]);
    const [modalVisible, setModalVisible] = useState(false);

    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [idSiswa, setIdSiswa] = useState<number | null>(null);
    const [status, setStatus] = useState('Hadir');

    useEffect(() => {
        fetchData();
        fetchSiswa();
    }, []);

    const fetchData = async () => {
        const { data, error } = await supabase
            .from('kehadiran')
            .select(`*, siswa(nama)`)
            .order('created_at', { ascending: false });

        if (error) console.log('Error fetch:', error);
        else setKehadiran(data);
    };

    const fetchSiswa = async () => {
        const { data } = await supabase.from('siswa').select('id, nama');
        setSiswa(data || []);
    };

    const handleSave = async () => {
        const payload = { id_siswa: idSiswa, status: status };

        if (selectedId) {
            await supabase.from('kehadiran').update(payload).eq('id', selectedId);
        } else {
            await supabase.from('kehadiran').insert([payload]);
        }

        setModalVisible(false);
        resetForm();
        fetchData();
    };

    const handleDelete = async (id: number) => {
        Alert.alert("Hapus", "Yakin ingin menghapus data ini?", [
            { text: "Batal" },
            {
                text: "Ya", onPress: async () => {
                    await supabase.from('kehadiran').delete().eq('id', id);
                    fetchData();
                }
            }
        ]);
    };

    const openEdit = (item: Kehadiran) => {
        setSelectedId(item.id);
        setIdSiswa(item.id_siswa);
        setStatus(item.status ?? '');
        setModalVisible(true);
    };

    const resetForm = () => {
        setSelectedId(null);
        setIdSiswa(null);
        setStatus('Hadir');
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Data Kehadiran</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => { resetForm(); setModalVisible(true); }}>
                <Text style={styles.addButtonText}>+ Tambah Kehadiran Baru</Text>
            </TouchableOpacity>

            <FlatList
                data={kehadiran}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <View>
                            <Text style={styles.name}>{item.siswa?.nama || 'Tanpa Nama'}</Text>
                            <Text style={styles.subText}>{item.status} - {new Date(item.created_at).toLocaleDateString()}</Text>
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

            <Modal visible={modalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>{selectedId ? 'Edit Data' : 'Tambah Data'}</Text>

                        <Text style={styles.label}>Pilih Siswa:</Text>
                        <Picker
                            selectedValue={idSiswa}
                            onValueChange={(itemValue) => setIdSiswa(itemValue)}
                        >
                            <Picker.Item label="-- Pilih Siswa --" value="" />
                            {siswa.map((s) => (
                                <Picker.Item key={s.id} label={s.nama} value={s.id} />
                            ))}
                        </Picker>

                        <Text style={styles.label}>Status:</Text>
                        <Picker
                            selectedValue={status}
                            onValueChange={(itemValue) => setStatus(itemValue)}
                        >
                            <Picker.Item label="Hadir" value="hadir" />
                            <Picker.Item label="Izin" value="izin" />
                            <Picker.Item label="Alpha" value="alpha" />
                        </Picker>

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