<?php
require_once __DIR__ . '/../config/koneksi.php';

$metrics    = qAll($conn, "SELECT * FROM group_metrics ORDER BY sort_order ASC, id ASC");
$stories    = qAll($conn, "SELECT * FROM about_stories ORDER BY sort_order ASC, id ASC");
$visions    = qAll($conn, "SELECT * FROM about_visions_missions ORDER BY item_type ASC, sort_order ASC, id ASC");
$milestones = qAll($conn, "SELECT * FROM about_milestones ORDER BY sort_order ASC, id ASC");
$team       = qAll($conn, "SELECT * FROM team_members ORDER BY sort_order ASC, id ASC");
$gallery    = qAll($conn, "SELECT * FROM about_gallery ORDER BY sort_order ASC, id ASC");
$cities     = qAll($conn, "SELECT * FROM expansion_cities ORDER BY sort_order ASC, id ASC");
?>
<div class="space-y-5" data-tab-scope="1">
  <div class="card p-5">
    <h2 class="text-lg font-extrabold text-[var(--text)]">About Us, Tim, Milestone & Peta Ekspansi</h2>
    <p class="text-xs text-[var(--muted)] mt-0.5">Pilih tab di bawah untuk mengelola tiap bagian halaman About Habit Group secara rapi.</p>
  </div>

  <div class="ui-tabs">
    <button type="button" class="ui-tab-btn is-active" data-tab="ab-metrics">Metrik <span class="ui-tab-count"><?php echo count($metrics); ?></span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-stories">Cerita <span class="ui-tab-count"><?php echo count($stories); ?></span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-visions">Visi & Misi <span class="ui-tab-count"><?php echo count($visions); ?></span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-milestones">Milestone <span class="ui-tab-count"><?php echo count($milestones); ?></span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-team">Tim <span class="ui-tab-count"><?php echo count($team); ?></span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-gallery">Galeri <span class="ui-tab-count"><?php echo count($gallery); ?></span></button>
    <button type="button" class="ui-tab-btn" data-tab="ab-cities">Ekspansi <span class="ui-tab-count"><?php echo count($cities); ?></span></button>
  </div>

  <!-- 1. Metrik -->
  <div class="card ui-tab-panel" data-tab-panel="ab-metrics">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Metrik Habit Group</h3>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="metric">+ Tambah Metrik</button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Angka / Nilai</th><th>Label & Sublabel</th><th>Penempatan</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($metrics)): ?>
            <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada data metrik.</td></tr>
          <?php else: foreach ($metrics as $m): ?>
            <tr>
              <td class="text-base font-extrabold text-[var(--primary)] tabular-nums"><?php echo h($m['metric_value']); ?></td>
              <td>
                <div class="font-bold text-xs text-[var(--text)]"><?php echo h($m['metric_label']); ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($m['metric_sublabel']); ?></div>
              </td>
              <td>
                <div class="flex flex-wrap gap-1">
                  <?php if ($m['show_on_home']): ?><span class="badge badge-info text-[10px]">Beranda</span><?php endif; ?>
                  <?php if ($m['show_on_about']): ?><span class="badge badge-neutral text-[10px]">About</span><?php endif; ?>
                </div>
              </td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="metric" data-row="<?php echo h(json_encode($m, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_metric" data-id="<?php echo (int)$m['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 2. Cerita About -->
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-stories">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Cerita Perjalanan (About Stories)</h3>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="story">+ Tambah Cerita</button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Gambar</th><th>Tab Label</th><th>Headline & Isi</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($stories)): ?>
            <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada cerita About.</td></tr>
          <?php else: foreach ($stories as $st): ?>
            <tr>
              <td><img src="<?php echo h($st['image_url'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td>
              <td><span class="badge badge-neutral font-mono text-[11px]"><?php echo h($st['tab_label']); ?></span></td>
              <td class="max-w-md">
                <div class="font-bold text-xs text-[var(--text)]"><?php echo h($st['headline']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h(plainSnippet($st['content'], 110)); ?></div>
              </td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="story" data-row="<?php echo h(json_encode($st, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_story" data-id="<?php echo (int)$st['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 3. Visi & Misi -->
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-visions">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Visi & Misi Habit Group</h3>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="vision_mission">+ Tambah Visi / Misi</button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Tipe & Kode</th><th>Judul</th><th>Penjelasan</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($visions)): ?>
            <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada data visi/misi.</td></tr>
          <?php else: foreach ($visions as $vm): ?>
            <tr>
              <td>
                <span class="badge <?php echo $vm['item_type'] === 'vision' ? 'badge-primary' : 'badge-info'; ?>"><?php echo h(ucfirst($vm['item_type'])); ?></span>
                <?php if (!empty($vm['index_code'])): ?><span class="font-mono text-xs text-[var(--muted)] ml-1"><?php echo h($vm['index_code']); ?></span><?php endif; ?>
              </td>
              <td class="font-bold text-xs text-[var(--text)]"><?php echo h($vm['title']); ?></td>
              <td class="text-xs text-[var(--muted)] max-w-md"><?php echo h(plainSnippet($vm['description'], 110)); ?></td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="vision_mission" data-row="<?php echo h(json_encode($vm, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_vision_mission" data-id="<?php echo (int)$vm['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 4. Milestone -->
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-milestones">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Jejak Langkah & Milestone</h3>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="milestone">+ Tambah Milestone</button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Foto</th><th>Tahun</th><th>Judul & Deskripsi</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($milestones)): ?>
            <tr><td colspan="4" class="text-center text-xs text-[var(--muted)] py-6">Belum ada milestone.</td></tr>
          <?php else: foreach ($milestones as $ms): ?>
            <tr>
              <td><img src="<?php echo h($ms['image_url'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-16 h-12 rounded-lg object-cover border border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'"></td>
              <td class="font-mono font-bold text-xs text-[var(--primary)]"><?php echo h($ms['year_label']); ?></td>
              <td class="max-w-md">
                <div class="font-bold text-xs text-[var(--text)]"><?php echo h($ms['title']); ?></div>
                <div class="text-[11px] text-[var(--muted)] truncate"><?php echo h(plainSnippet($ms['description'], 110)); ?></div>
              </td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="milestone" data-row="<?php echo h(json_encode($ms, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_milestone" data-id="<?php echo (int)$ms['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 5. Tim Kepemimpinan -->
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-team">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Tim Kepemimpinan Habit Group</h3>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="team_member">+ Tambah Anggota Tim</button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Foto</th><th>Nama Lengkap</th><th>Jabatan</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($team)): ?>
            <tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada anggota tim.</td></tr>
          <?php else: foreach ($team as $tm): ?>
            <tr>
              <td><img src="<?php echo h($tm['photo_url'] ?: '/assets/images/admin_avatar.jpg'); ?>" alt="" class="w-10 h-10 rounded-full object-cover border border-[var(--border)]" onerror="this.src='/assets/images/admin_avatar.jpg'"></td>
              <td class="font-bold text-xs text-[var(--text)]"><?php echo h($tm['name']); ?></td>
              <td class="text-xs text-[var(--muted)]"><?php echo h($tm['role']); ?></td>
              <td><span class="badge <?php echo $tm['is_active'] ? 'badge-success' : 'badge-neutral'; ?>"><?php echo $tm['is_active'] ? 'Aktif' : 'Nonaktif'; ?></span></td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="team_member" data-row="<?php echo h(json_encode($tm, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_team_member" data-id="<?php echo (int)$tm['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 6. Galeri About -->
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-gallery">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Galeri Visual About</h3>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="about_gallery">+ Tambah Foto Galeri</button>
    </div>
    <div class="card-body grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <?php if (empty($gallery)): ?>
        <div class="md:col-span-3 text-center text-xs text-[var(--muted)] py-6">Belum ada foto galeri About.</div>
      <?php else: foreach ($gallery as $ag): ?>
        <div class="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] overflow-hidden flex flex-col">
          <img src="<?php echo h($ag['image_url'] ?: '/assets/images/artisan_coffee.jpg'); ?>" alt="" class="w-full h-36 object-cover border-b border-[var(--border)]" onerror="this.src='/assets/images/artisan_coffee.jpg'">
          <div class="p-3.5 flex-1 flex flex-col justify-between gap-3">
            <div>
              <h4 class="text-xs font-bold text-[var(--text)]"><?php echo h($ag['title']); ?></h4>
              <p class="text-[11px] text-[var(--muted)] mt-1"><?php echo h(plainSnippet($ag['caption'], 110)); ?></p>
            </div>
            <div class="flex items-center justify-end gap-1.5 pt-2 border-t border-[var(--border)]">
              <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="about_gallery" data-row="<?php echo h(json_encode($ag, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
              <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_about_gallery" data-id="<?php echo (int)$ag['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
            </div>
          </div>
        </div>
      <?php endforeach; endif; ?>
    </div>
  </div>

  <!-- 7. Peta Ekspansi -->
  <div class="card ui-tab-panel hidden" data-tab-panel="ab-cities">
    <div class="card-header">
      <h3 class="text-sm font-bold text-[var(--text)]">Peta Ekspansi Kota Indonesia</h3>
      <button type="button" class="btn btn-primary btn-sm btn-entity-modal" data-entity="expansion_city">+ Tambah Kota</button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead><tr><th>Kota & Wilayah</th><th>Status</th><th>Target</th><th>Ringkasan</th><th class="text-right">Aksi</th></tr></thead>
        <tbody>
          <?php if (empty($cities)): ?>
            <tr><td colspan="5" class="text-center text-xs text-[var(--muted)] py-6">Belum ada kota ekspansi.</td></tr>
          <?php else: foreach ($cities as $c): ?>
            <tr>
              <td>
                <div class="font-bold text-xs text-[var(--text)]"><?php echo h($c['city_name']); ?> <?php if ($c['is_default']): ?><span class="badge badge-primary text-[10px]">Default</span><?php endif; ?></div>
                <div class="text-[11px] text-[var(--muted)]"><?php echo h($c['region_label']); ?></div>
              </td>
              <td><span class="badge <?php echo $c['status'] === 'active' ? 'badge-success' : 'badge-neutral'; ?>"><?php echo h($c['status_label']); ?></span></td>
              <td class="text-xs font-semibold"><?php echo h($c['target_badge']); ?></td>
              <td class="text-xs text-[var(--muted)] max-w-xs"><?php echo h(plainSnippet($c['summary'], 110)); ?></td>
              <td class="text-right space-x-1.5 whitespace-nowrap">
                <button type="button" class="btn btn-secondary btn-sm btn-entity-modal" data-entity="expansion_city" data-row="<?php echo h(json_encode($c, JSON_UNESCAPED_UNICODE)); ?>">Edit</button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-item" data-proses="proses/about-proses.php" data-action="delete_expansion_city" data-id="<?php echo (int)$c['id']; ?>" data-reload="pages/about-cms.php">Hapus</button>
              </td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
