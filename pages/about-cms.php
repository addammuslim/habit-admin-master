<?php
require_once __DIR__ . '/../config/koneksi.php';

$metrics    = qAll($conn, "SELECT * FROM group_metrics ORDER BY sort_order ASC, id ASC");
$stories    = qAll($conn, "SELECT * FROM about_stories ORDER BY sort_order ASC, id ASC");
$visions    = qAll($conn, "SELECT * FROM about_visions_missions ORDER BY item_type ASC, sort_order ASC, id ASC");
$milestones = qAll($conn, "SELECT * FROM about_milestones ORDER BY sort_order ASC, id ASC");
$teams      = qAll($conn, "SELECT * FROM team_members ORDER BY sort_order ASC, id ASC");
$cities     = qAll($conn, "SELECT * FROM expansion_cities ORDER BY sort_order ASC, id ASC");
$galleries  = qAll($conn, "SELECT * FROM about_gallery ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-6">
  <div>
    <h2 class="text-lg font-extrabold text-[var(--text)]">About Us, Tim, Milestone & Peta Ekspansi</h2>
    <p class="text-xs text-[var(--muted)]">Kelola metrik grup, cerita perjalanan, visi & misi, tim kepemimpinan, galeri About, serta kota target ekspansi Indonesia.</p>
  </div>

  <!-- 1. Group Metrics -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">1. Metrik Habit Group (`group_metrics`)</h3>
    </div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-6 gap-3 p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/about-proses.php" data-reload="pages/about-cms.php">
        <input type="hidden" name="action" value="save_metric">
        <input type="hidden" name="id" value="0">
        <div>
          <label class="form-label text-[11px]">Angka / Nilai</label>
          <input type="text" name="metric_value" class="form-input text-xs" placeholder="7+" required>
        </div>
        <div>
          <label class="form-label text-[11px]">Label Utama</label>
          <input type="text" name="metric_label" class="form-input text-xs" placeholder="Destinasi Aktif" required>
        </div>
        <div class="md:col-span-2">
          <label class="form-label text-[11px]">Sublabel</label>
          <input type="text" name="metric_sublabel" class="form-input text-xs" placeholder="Keterangan singkat">
        </div>
        <div>
          <label class="form-label text-[11px]">Urutan</label>
          <input type="number" name="sort_order" class="form-input text-xs" value="5">
          <input type="hidden" name="show_on_home" value="1">
          <input type="hidden" name="show_on_about" value="1">
        </div>
        <div class="flex items-end">
          <button type="submit" class="btn btn-primary btn-sm w-full">+ Tambah</button>
        </div>
      </form>

      <div class="table-container border border-[var(--border)]">
        <table class="data-table">
          <thead>
            <tr><th>Nilai</th><th>Label</th><th>Sublabel</th><th class="text-right">Aksi</th></tr>
          </thead>
          <tbody>
            <?php foreach ($metrics as $m): ?>
              <tr>
                <td class="font-extrabold text-[var(--primary)]"><?php echo h($m['metric_value']); ?></td>
                <td class="font-semibold"><?php echo h($m['metric_label']); ?></td>
                <td class="text-xs text-[var(--muted)]"><?php echo h($m['metric_sublabel']); ?></td>
                <td class="text-right">
                  <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_metric" data-id="<?php echo (int)$m['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- 2. Peta Ekspansi Indonesia -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">2. Peta Ekspansi Kota Indonesia (`expansion_cities`)</h3>
    </div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-6 gap-3 p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/about-proses.php" data-reload="pages/about-cms.php">
        <input type="hidden" name="action" value="save_expansion_city">
        <input type="hidden" name="id" value="0">
        <div>
          <label class="form-label text-[11px]">Kode Kota</label>
          <input type="text" name="city_key" class="form-input text-xs font-mono" placeholder="semarang" required>
        </div>
        <div>
          <label class="form-label text-[11px]">Nama Kota</label>
          <input type="text" name="city_name" class="form-input text-xs" placeholder="Semarang" required>
        </div>
        <div>
          <label class="form-label text-[11px]">Wilayah</label>
          <input type="text" name="region_label" class="form-input text-xs" placeholder="Jawa Tengah">
        </div>
        <div>
          <label class="form-label text-[11px]">Status</label>
          <select name="status" class="form-select text-xs">
            <option value="target">Target Ekspansi</option>
            <option value="active">Wilayah Aktif</option>
          </select>
        </div>
        <div>
          <label class="form-label text-[11px]">Badge Target</label>
          <input type="text" name="target_badge" class="form-input text-xs" placeholder="Target 2028">
        </div>
        <div>
          <label class="form-label text-[11px]">Urutan</label>
          <input type="number" name="sort_order" class="form-input text-xs" value="9">
        </div>
        <div class="md:col-span-2">
          <label class="form-label text-[11px]">Label Status</label>
          <input type="text" name="status_label" class="form-input text-xs" value="Kisi Target Ekspansi">
        </div>
        <div class="md:col-span-3">
          <label class="form-label text-[11px]">Ringkasan Rencana</label>
          <input type="text" name="summary" class="form-input text-xs" placeholder="Rencana brand di kota ini">
        </div>
        <div class="flex items-end">
          <button type="submit" class="btn btn-primary btn-sm w-full">+ Tambah Kota</button>
        </div>
      </form>

      <div class="table-container border border-[var(--border)]">
        <table class="data-table">
          <thead>
            <tr><th>Kota</th><th>Status</th><th>Badge</th><th>Ringkasan</th><th class="text-right">Aksi</th></tr>
          </thead>
          <tbody>
            <?php foreach ($cities as $c): ?>
              <tr>
                <td>
                  <div class="font-bold"><?php echo h($c['city_name']); ?></div>
                  <div class="text-[11px] text-[var(--muted)]"><?php echo h($c['region_label']); ?></div>
                </td>
                <td>
                  <span class="badge <?php echo $c['status'] === 'active' ? 'badge-success' : 'badge-neutral'; ?>">
                    <?php echo h($c['status_label']); ?>
                  </span>
                </td>
                <td class="text-xs font-semibold"><?php echo h($c['target_badge']); ?></td>
                <td class="text-xs text-[var(--muted)] max-w-md"><?php echo h($c['summary']); ?></td>
                <td class="text-right">
                  <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_expansion_city" data-id="<?php echo (int)$c['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- 3. Stories, Visi/Misi & Milestone -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card">
      <div class="card-header">
        <h3 class="text-sm font-bold text-[var(--text)]">3. Cerita About (`about_stories`)</h3>
      </div>
      <div class="card-body space-y-4">
        <form class="space-y-2.5 p-3 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/about-proses.php" data-reload="pages/about-cms.php">
          <input type="hidden" name="action" value="save_story">
          <input type="hidden" name="id" value="0">
          <div class="grid grid-cols-2 gap-2">
            <input type="text" name="tab_label" class="form-input text-xs" placeholder="04 · Bab Baru" required>
            <input type="number" name="sort_order" class="form-input text-xs" value="4">
          </div>
          <input type="text" name="headline" class="form-input text-xs" placeholder="Headline cerita" required>
          <textarea name="content" rows="2" class="form-textarea text-xs" placeholder="Isi cerita..."></textarea>
          <div class="flex gap-2">
            <input type="text" name="image_url" class="form-input text-xs flex-1" placeholder="URL gambar (opsional)">
            <button type="submit" class="btn btn-primary btn-sm">Tambah</button>
          </div>
        </form>
        <div class="space-y-2">
          <?php foreach ($stories as $st): ?>
            <div class="p-3 rounded-lg border border-[var(--border)] flex items-start justify-between gap-3">
              <div class="min-w-0">
                <div class="text-[11px] font-mono text-[var(--muted)]"><?php echo h($st['tab_label']); ?></div>
                <div class="text-xs font-bold text-[var(--text)]"><?php echo h($st['headline']); ?></div>
                <div class="text-[11px] text-[var(--muted)] mt-1"><?php echo h($st['content']); ?></div>
              </div>
              <button type="button" class="btn btn-danger btn-sm shrink-0 btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_story" data-id="<?php echo (int)$st['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
            </div>
          <?php endforeach; ?>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="text-sm font-bold text-[var(--text)]">4. Visi & Misi (`about_visions_missions`)</h3>
      </div>
      <div class="card-body space-y-4">
        <form class="space-y-2.5 p-3 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/about-proses.php" data-reload="pages/about-cms.php">
          <input type="hidden" name="action" value="save_vision_mission">
          <input type="hidden" name="id" value="0">
          <div class="grid grid-cols-3 gap-2">
            <select name="item_type" class="form-select text-xs">
              <option value="mission">Misi</option>
              <option value="vision">Visi</option>
            </select>
            <input type="text" name="index_code" class="form-input text-xs" placeholder="04">
            <input type="number" name="sort_order" class="form-input text-xs" value="4">
          </div>
          <input type="text" name="title" class="form-input text-xs" placeholder="Judul visi / misi" required>
          <div class="flex gap-2">
            <input type="text" name="description" class="form-input text-xs flex-1" placeholder="Penjelasan singkat">
            <button type="submit" class="btn btn-primary btn-sm">Tambah</button>
          </div>
        </form>
        <div class="space-y-2">
          <?php foreach ($visions as $v): ?>
            <div class="p-3 rounded-lg border border-[var(--border)] flex items-start justify-between gap-3">
              <div>
                <span class="badge <?php echo $v['item_type'] === 'vision' ? 'badge-primary' : 'badge-neutral'; ?> text-[10px]">
                  <?php echo h(strtoupper($v['item_type']) . ($v['index_code'] ? ' ' . $v['index_code'] : '')); ?>
                </span>
                <div class="text-xs font-bold mt-1"><?php echo h($v['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)] mt-0.5"><?php echo h($v['description']); ?></div>
              </div>
              <button type="button" class="btn btn-danger btn-sm shrink-0 btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_vision_mission" data-id="<?php echo (int)$v['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
            </div>
          <?php endforeach; ?>
        </div>
      </div>
    </div>
  </div>

  <!-- 5. Milestones & Team Members -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card">
      <div class="card-header">
        <h3 class="text-sm font-bold text-[var(--text)]">5. Milestone Perjalanan (`about_milestones`)</h3>
      </div>
      <div class="card-body space-y-4">
        <form class="space-y-2.5 p-3 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/about-proses.php" data-reload="pages/about-cms.php">
          <input type="hidden" name="action" value="save_milestone">
          <input type="hidden" name="id" value="0">
          <div class="grid grid-cols-3 gap-2">
            <input type="text" name="year_label" class="form-input text-xs" placeholder="2027" required>
            <input type="text" name="title" class="form-input text-xs col-span-2" placeholder="Judul pencapaian" required>
          </div>
          <textarea name="description" rows="2" class="form-textarea text-xs" placeholder="Deskripsi milestone..."></textarea>
          <div class="grid grid-cols-3 gap-2">
            <input type="text" name="image_url" class="form-input text-xs col-span-2" placeholder="URL gambar" value="/assets/images/artisan_coffee.jpg">
            <button type="submit" class="btn btn-primary btn-sm">Tambah</button>
          </div>
        </form>
        <div class="space-y-2">
          <?php foreach ($milestones as $ms): ?>
            <div class="p-3 rounded-lg border border-[var(--border)] flex items-start justify-between gap-3">
              <div>
                <div class="text-xs font-bold"><span class="font-mono text-[var(--primary)]"><?php echo h($ms['year_label']); ?></span> · <?php echo h($ms['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)] mt-0.5"><?php echo h($ms['description']); ?></div>
              </div>
              <button type="button" class="btn btn-danger btn-sm shrink-0 btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_milestone" data-id="<?php echo (int)$ms['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
            </div>
          <?php endforeach; ?>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="text-sm font-bold text-[var(--text)]">6. Tim Kepemimpinan (`team_members`)</h3>
      </div>
      <div class="card-body space-y-4">
        <form class="space-y-2.5 p-3 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/about-proses.php" data-reload="pages/about-cms.php">
          <input type="hidden" name="action" value="save_team_member">
          <input type="hidden" name="id" value="0">
          <input type="hidden" name="is_active" value="1">
          <div class="grid grid-cols-2 gap-2">
            <input type="text" name="name" class="form-input text-xs" placeholder="Nama Lengkap" required>
            <input type="text" name="role" class="form-input text-xs" placeholder="Jabatan" required>
          </div>
          <div class="grid grid-cols-3 gap-2">
            <input type="text" name="photo_url" class="form-input text-xs col-span-2" value="/assets/images/admin_avatar.jpg">
            <button type="submit" class="btn btn-primary btn-sm">Tambah Tim</button>
          </div>
        </form>
        <div class="space-y-2">
          <?php foreach ($teams as $tm): ?>
            <div class="p-3 rounded-lg border border-[var(--border)] flex items-center justify-between gap-3">
              <div>
                <div class="text-xs font-bold"><?php echo h($tm['name']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($tm['role']); ?></div>
              </div>
              <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_team_member" data-id="<?php echo (int)$tm['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
            </div>
          <?php endforeach; ?>
        </div>
      </div>
    </div>
  </div>

  <!-- 7. About Gallery -->
  <div class="card">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">7. Galeri About (`about_gallery`)</h3>
    </div>
    <div class="card-body space-y-4">
      <form class="grid grid-cols-1 md:grid-cols-4 gap-3 p-3.5 rounded-lg bg-[var(--surface-subtle)] border border-dashed border-[var(--border)] ajax-form" data-proses="proses/about-proses.php" data-reload="pages/about-cms.php">
        <input type="hidden" name="action" value="save_about_gallery">
        <input type="hidden" name="id" value="0">
        <input type="text" name="title" class="form-input text-xs" placeholder="Judul foto" required>
        <input type="text" name="caption" class="form-input text-xs" placeholder="Keterangan foto">
        <input type="text" name="image_url" class="form-input text-xs" placeholder="URL Gambar" required>
        <button type="submit" class="btn btn-primary btn-sm">+ Tambah Foto</button>
      </form>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <?php foreach ($galleries as $g): ?>
          <div class="p-3 rounded-lg border border-[var(--border)] flex flex-col justify-between gap-2">
            <div>
              <div class="text-xs font-bold"><?php echo h($g['title']); ?></div>
              <div class="text-[11px] text-[var(--muted)] mt-0.5"><?php echo h($g['caption']); ?></div>
              <div class="text-[10px] font-mono text-[var(--muted)] mt-1 truncate"><?php echo h($g['image_url']); ?></div>
            </div>
            <button type="button" class="btn btn-danger btn-sm self-end btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_about_gallery" data-id="<?php echo (int)$g['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </div>
</div>
