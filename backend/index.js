
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const PORT = 3000;

// Mengaktifkan CORS
app.use(cors());

// Mengizinkan pengiriman data dan foto maksimal 50 MB
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Mengambil seluruh data laporan
app.get('/api/laporan', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM laporan_barang ORDER BY id DESC'
        );

        res.json(result.rows);

    } catch (err) {
        console.error('Gagal mengambil laporan:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// Menyimpan data laporan baru
app.post('/api/laporan', async (req, res) => {
    try {
        const {
            nama_mahasiswa,
            nim,
            nama_barang,
            jenis_laporan,
            kategori,
            lokasi,
            tanggal,
            deskripsi,
            kontak,
            gambar
        } = req.body;

        // Validasi jenis laporan
        if (!['Hilang', 'Ditemukan'].includes(jenis_laporan)) {
            return res.status(400).json({
                error: 'Jenis laporan harus Hilang atau Ditemukan.'
            });
        }

        if (!nama_barang || !lokasi || !kontak) {
            return res.status(400).json({
                error: 'Nama barang, lokasi, dan kontak wajib diisi.'
            });
        }

        const result = await pool.query(
            `INSERT INTO laporan_barang
            (nama_mahasiswa, nim, nama_barang, jenis_laporan,
             kategori, lokasi, tanggal, deskripsi, kontak, gambar)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *`,
            [
                nama_mahasiswa || '',
                nim || '',
                nama_barang.trim(),
                jenis_laporan,
                kategori || 'Lainnya',
                lokasi.trim(),
                tanggal || null,
                deskripsi || '',
                kontak.trim(),
                gambar || ''
            ]
        );

        res.status(201).json(result.rows[0]);

    } catch (err) {
        console.error('Gagal menyimpan laporan:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// Mengubah status laporan barang hilang menjadi selesai
app.patch('/api/laporan/:id/ditemukan', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                error: 'ID laporan tidak valid.'
            });
        }

        const result = await pool.query(
            `UPDATE laporan_barang
             SET status = 'Selesai'
             WHERE id = $1
               AND jenis_laporan = 'Hilang'
               AND (status IS NULL OR status = 'Aktif')
             RETURNING *`,
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                error: 'Laporan hilang tidak ditemukan atau sudah selesai.'
            });
        }

        res.json({
            message: 'Barang berhasil ditandai sudah ditemukan.',
            data: result.rows[0]
        });

    } catch (err) {
        console.error('Gagal memperbarui laporan:', err.message);

        res.status(500).json({
            error: err.message
        });
    }
});

// Mengecek koneksi database
pool.query('SELECT NOW()')
    .then(() => console.log('Database berhasil terhubung!'))
    .catch(err => console.error('Koneksi database gagal:', err.message));

// Halaman utama backend
app.get('/', (req, res) => {
    res.send('Backend berhasil berjalan!');
});

// Menjalankan server
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});
