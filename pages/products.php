<?php
require_once __DIR__ . '/../backend/product-page-data.php';
$baseUrl = '/master-admin/';
?>

<link rel="stylesheet" href="/master-admin/assets/css/products.css?v=<?= filemtime(__DIR__ . '/../assets/css/products.css') ?>">

<div class="pm-page space-y-5">

    <!-- PAGE HEADER -->
    <div class="pm-header-bar">
        <div>
            <div class="flex items-center gap-2 text-xs font-bold text-primary mb-2">
                <span class="w-2 h-2 rounded-full bg-primary"></span>
                INVENTORY MANAGEMENT
            </div>
            <h1 class="text-2xl sm:text-[26px] font-bold tracking-tight text-text">
                Manajemen Produk
            </h1>
            <p class="text-sm text-muted mt-1">
                Kelola katalog, harga, persediaan, dan informasi produk.
            </p>
        </div>

        <button type="button" onclick="productOpenModal()" class="pm-btn pm-add-btn btn btn-primary">
            <span class="text-lg leading-none">＋</span>
            Tambah Produk
        </button>
    </div>

    <!-- STATISTICS -->
    <div class="grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-4 gap-3">
        <div class="card bg-surface border border-border p-4 sm:p-5">
            <div class="flex items-center justify-between gap-3">
                <div>
                    <p class="text-xs font-semibold text-muted">Total Produk</p>
                    <p class="text-2xl font-bold tracking-tight text-text mt-2"><?= number_format($totalProducts) ?></p>
                    <p class="text-[11px] text-muted mt-1">Seluruh katalog</p>
                </div>
                <div class="pm-stat-icon bg-primary-light text-primary">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m21 8-9-5-9 5v8l9 5 9-5V8Z"/><path d="m3.3 7.5 8.7 5 8.7-5M12 22V12.5"/></svg>
                </div>
            </div>
        </div>

        <div class="card bg-surface border border-border p-4 sm:p-5">
            <div class="flex items-center justify-between gap-3">
                <div>
                    <p class="text-xs font-semibold text-muted">Produk Aktif</p>
                    <p class="text-2xl font-bold tracking-tight text-text mt-2"><?= number_format($activeProducts) ?></p>
                    <p class="text-[11px] text-emerald-600 mt-1">Produk tersedia</p>
                </div>
                <div class="pm-stat-icon bg-emerald-50 text-emerald-600">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 6 9 17l-5-5"/><circle cx="12" cy="12" r="10"/></svg>
                </div>
            </div>
        </div>

        <div class="card bg-surface border border-border p-4 sm:p-5">
            <div class="flex items-center justify-between gap-3">
                <div>
                    <p class="text-xs font-semibold text-muted">Produk Nonaktif</p>
                    <p class="text-2xl font-bold tracking-tight text-text mt-2"><?= number_format($inactiveProducts) ?></p>
                    <p class="text-[11px] text-amber-600 mt-1">Tidak ditampilkan</p>
                </div>
                <div class="pm-stat-icon bg-amber-50 text-amber-600">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/></svg>
                </div>
            </div>
        </div>

        <div class="card bg-surface border border-border p-4 sm:p-5">
            <div class="flex items-center justify-between gap-3">
                <div>
                    <p class="text-xs font-semibold text-muted">Total Stok</p>
                    <p class="text-2xl font-bold tracking-tight text-text mt-2"><?= number_format($totalStock) ?></p>
                    <p class="text-[11px] text-muted mt-1">Unit persediaan</p>
                </div>
                <div class="pm-stat-icon bg-violet-50 text-violet-600">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19V5m0 14h16"/><path d="m7 15 3-4 3 2 5-7"/></svg>
                </div>
            </div>
        </div>
    </div>

    <!-- PRODUCT TABLE -->
    <section class="card bg-surface border border-border overflow-hidden">
        <div class="p-4 sm:p-5 border-b border-border">
            <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h2 class="font-bold text-text text-base">Daftar Produk</h2>
                    <p id="productFilterSummary" class="text-xs text-muted mt-1">Menampilkan <?= number_format($totalProducts) ?> produk.</p>
                </div>

                <div class="pm-toolbar-controls">
                    <div class="pm-search-box">
                        <svg class="pm-search-icon text-muted" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
                        <input id="productSearch" type="text" class="form-input pm-search-input text-xs" placeholder="Cari nama produk atau SKU..." autocomplete="off">
                        <button type="button" id="productSearchClear" class="pm-search-clear hidden text-muted hover:text-text" title="Hapus pencarian">✕</button>
                    </div>
                    <select id="productStatusFilter" class="form-select pm-status-select text-xs">
                        <option value="all">Semua Status</option>
                        <option value="active">Aktif</option>
                        <option value="inactive">Nonaktif</option>
                    </select>
                </div>
            </div>
        </div>

        <div class="px-4 sm:px-5 py-3 border-b border-border bg-surface-subtle flex flex-col sm:flex-row sm:items-center gap-3">
            <label class="inline-flex items-center gap-2 text-xs font-semibold text-muted">
                <input type="checkbox" id="productSelectAll" class="rounded border-border">
                Pilih semua
            </label>
            <span id="productSelectedCount" class="text-xs text-muted">0 produk dipilih</span>
            <div class="sm:ml-auto flex flex-col sm:flex-row gap-2">
                <select id="bulkProductStatus" class="form-select text-xs sm:w-44">
                    <option value="">Ubah status massal...</option>
                    <option value="active">Jadikan Aktif</option>
                    <option value="inactive">Jadikan Nonaktif</option>
                </select>
                <button type="button" id="applyBulkProductStatus" class="pm-btn btn btn-secondary" disabled>Terapkan</button>
            </div>
        </div>
        <div class="pm-table-wrap">
            <table class="pm-table text-text w-full">
                <thead class="bg-surface-subtle text-muted">
                    <tr>
                        <th style="width:42px"><span class="sr-only">Pilih</span></th>
                        <th style="width:34%">Nama Produk</th>
                        <th>SKU</th>
                        <th>Harga Jual</th>
                        <th>Stok</th>
                        <th>Status</th>
                        <th class="text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody id="productTableBody">
                <?php if (empty($products)): ?>
                    <tr id="productEmptyInitial">
                        <td colspan="7">
                            <div class="pm-empty">
                                <div class="mx-auto mb-3 w-12 h-12 rounded-2xl bg-surface-subtle flex items-center justify-center text-muted">
                                    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m21 8-9-5-9 5v8l9 5 9-5V8Z"/><path d="m3.3 7.5 8.7 5 8.7-5M12 22V12.5"/></svg>
                                </div>
                                <p class="font-semibold text-text">Belum ada produk</p>
                                <p class="text-xs mt-1">Tambahkan produk pertama untuk mulai mengelola katalog.</p>
                            </div>
                        </td>
                    </tr>
                <?php else: ?>
                    <?php foreach ($products as $product): ?>
                        <?php
                            $productImage = !empty($product['image']) ? $baseUrl . ltrim($product['image'], '/') : '';
                            $stockLow = (int)$product['stock'] <= (int)$product['min_stock'];
                            $productJson = json_encode($product, JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_TAG | JSON_HEX_AMP);
                            $galleryImages = $product['gallery'] ?? [];
                        ?>
                        <tr class="product-row hover:bg-surface-subtle/60"
                            data-id="<?= (int)$product['id'] ?>"
                            data-name="<?= productEscape(mb_strtolower($product['name'], 'UTF-8')) ?>"
                            data-sku="<?= productEscape(mb_strtolower($product['sku'], 'UTF-8')) ?>"
                            data-status="<?= productEscape($product['status']) ?>">
                            <td><input type="checkbox" class="product-row-select rounded border-border" value="<?= (int)$product['id'] ?>" aria-label="Pilih <?= productEscape($product['name']) ?>"></td>
                            <td>
                                <div class="pm-product-media">
                                    <?php if ($productImage): ?>
                                        <img src="<?= productEscape($productImage) ?>" alt="<?= productEscape($product['name']) ?>" class="pm-product-thumb">
                                    <?php else: ?>
                                        <div class="pm-product-thumb flex items-center justify-center text-muted"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg></div>
                                    <?php endif; ?>
                                    <?php $extraShown = 0; foreach ($galleryImages as $galleryImage): ?>
                                        <?php if ((int)$galleryImage['is_primary'] === 1) continue; ?>
                                        <?php if ($extraShown < 2): ?>
                                            <img src="<?= productEscape($baseUrl . ltrim($galleryImage['image'], '/')) ?>" alt="Foto tambahan" class="pm-extra-thumb">
                                        <?php endif; ?>
                                        <?php $extraShown++; ?>
                                    <?php endforeach; ?>
                                    <?php if ($extraShown > 2): ?><span class="pm-more-thumb">+<?= $extraShown - 2 ?></span><?php endif; ?>
                                    <div class="min-w-0 ml-2">
                                        <p class="pm-product-title text-text"><?= productEscape($product['name']) ?></p>
                                        <p class="pm-product-subtitle">SKU: <?= productEscape($product['sku']) ?></p>
                                    </div>
                                </div>
                            </td>
                            <td><span class="text-xs font-semibold text-muted"><?= productEscape($product['sku']) ?></span></td>
                            <td><span class="text-sm font-bold text-text whitespace-nowrap">Rp <?= number_format((float)$product['selling_price'], 0, ',', '.') ?></span><span class="block text-[10px] text-muted mt-1">Beli: Rp <?= number_format((float)$product['purchase_price'], 0, ',', '.') ?></span></td>
                            <td><span class="text-sm font-bold <?= $stockLow ? 'text-amber-600' : 'text-text' ?>"><?= number_format((int)$product['stock']) ?></span><span class="text-[11px] text-muted ml-1"><?= productEscape($product['unit']) ?></span><?php if ($stockLow): ?><span class="block text-[10px] text-amber-600 mt-1">Stok menipis</span><?php endif; ?></td>
                            <td>
                                <button type="button" class="pm-status-toggle <?= $product['status'] === 'active' ? 'is-active' : 'is-inactive' ?> product-status-btn" data-id="<?= (int)$product['id'] ?>" data-status="<?= productEscape($product['status']) ?>" aria-label="Ubah status produk">
                                    <span class="pm-status-dot"></span><span class="status-label"><?= $product['status'] === 'active' ? 'Aktif' : 'Nonaktif' ?></span>
                                </button>
                            </td>
                            <td>
                                <div class="flex items-center justify-end gap-2">
                                    <button type="button" class="pm-action-btn product-preview-btn text-primary" data-product="<?= productEscape($productJson) ?>" title="Preview produk">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg> Preview
                                    </button>
                                    <button type="button" class="pm-action-btn product-edit-btn text-text" data-product="<?= productEscape($productJson) ?>" title="Edit produk">
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/></svg> Edit
                                    </button>
                                    <button type="button" class="pm-action-btn product-delete-btn text-red-600" data-id="<?= (int)$product['id'] ?>" data-name="<?= productEscape($product['name']) ?>" title="Hapus produk">
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></svg> Hapus
                                    </button>
                                </div>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                    <tr id="productNoResults" class="hidden"><td colspan="7" class="text-center py-10 text-sm text-muted">Tidak ada produk yang cocok dengan pencarian.</td></tr>
                <?php endif; ?>
                </tbody>
            </table>
        </div>

        <div class="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-t border-border bg-surface-subtle">
            <p class="text-[11px] text-muted">Total <?= number_format($totalProducts) ?> produk</p>
            <p class="text-[11px] text-muted">Data inventaris</p>
        </div>
    </section>
</div>

<!-- PRODUCT MODAL: moved to document.body by JavaScript -->
<div id="productModal" class="pm-modal" aria-hidden="true">
    <div id="productModalContent" class="pm-modal-panel bg-surface text-text">
        <div class="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-6 py-4 bg-surface border-b border-border">
            <div>
                <div class="text-[10px] font-extrabold tracking-widest text-primary mb-1">PRODUCT INFORMATION</div>
                <h2 id="productModalTitle" class="text-lg font-bold text-text">Tambah Produk</h2>
                <p class="text-xs text-muted mt-1">Isi detail produk dengan informasi yang benar.</p>
            </div>
            <button type="button" onclick="productCloseModal()" aria-label="Tutup modal" class="w-9 h-9 flex items-center justify-center rounded-xl bg-surface-subtle text-muted hover:bg-red-50 hover:text-red-600 text-xl">×</button>
        </div>

        <form id="productForm" enctype="multipart/form-data" class="p-5 sm:p-6 space-y-5">
            <input type="hidden" name="action" value="save">
            <input type="hidden" name="csrf_token" value="<?= productEscape($csrf) ?>">
            <input type="hidden" name="id" id="pf-id" value="0">

            <section>
                <div class="flex items-center gap-2 mb-3">
                    <span class="w-6 h-6 rounded-lg bg-primary-light text-primary flex items-center justify-center text-xs font-bold">01</span>
                    <h3 class="text-sm font-bold text-text">Informasi Dasar</h3>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label class="form-label" for="pf-sku">SKU Produk <span class="text-red-500">*</span></label>
                        <input class="form-input" type="text" name="sku" id="pf-sku" required placeholder="Contoh: PRD-001">
                    </div>
                    <div>
                        <label class="form-label" for="pf-name">Nama Produk <span class="text-red-500">*</span></label>
                        <input class="form-input" type="text" name="name" id="pf-name" required placeholder="Masukkan nama produk">
                    </div>
                    <div>
                        <label class="form-label" for="pf-category">Category ID</label>
                        <input class="form-input" type="number" name="category_id" id="pf-category" min="1" placeholder="Opsional">
                    </div>
                    <div>
                        <label class="form-label" for="pf-unit">Satuan Produk</label>
                        <input class="form-input" type="text" name="unit" id="pf-unit" value="pcs" placeholder="pcs, kg, box, dll.">
                    </div>
                </div>
            </section>

            <div class="border-t border-border"></div>

            <section>
                <div class="flex items-center gap-2 mb-3">
                    <span class="w-6 h-6 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center text-xs font-bold">02</span>
                    <h3 class="text-sm font-bold text-text">Harga dan Persediaan</h3>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label class="form-label" for="pf-purchase">Harga Beli (Rp)</label>
                        <input class="form-input" type="number" name="purchase_price" id="pf-purchase" min="0" step="0.01" value="0">
                    </div>
                    <div>
                        <label class="form-label" for="pf-selling">Harga Jual (Rp)</label>
                        <input class="form-input" type="number" name="selling_price" id="pf-selling" min="0" step="0.01" value="0">
                    </div>
                    <div>
                        <label class="form-label" for="pf-stock">Stok Saat Ini</label>
                        <input class="form-input" type="number" name="stock" id="pf-stock" min="0" value="0">
                    </div>
                    <div>
                        <label class="form-label" for="pf-min-stock">Minimum Stok</label>
                        <input class="form-input" type="number" name="min_stock" id="pf-min-stock" min="0" value="5">
                    </div>
                </div>
            </section>

            <div class="border-t border-border"></div>

            <section>
                <div class="flex items-center gap-2 mb-3">
                    <span class="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-xs font-bold">03</span>
                    <h3 class="text-sm font-bold text-text">Deskripsi Produk</h3>
                </div>
                <textarea class="form-input resize-y" name="description" id="pf-description" rows="3" placeholder="Tuliskan detail atau keterangan produk..."></textarea>
            </section>

            <div class="border-t border-border"></div>

            <section>
                <div class="flex items-center gap-2 mb-3">
                    <span class="w-6 h-6 rounded-lg bg-primary-light text-primary flex items-center justify-center text-xs font-bold">04</span>
                    <h3 class="text-sm font-bold text-text">Foto Utama Produk</h3>
                </div>
                <p class="text-[11px] text-muted mb-3">Foto ini digunakan sebagai gambar utama yang tampil di daftar produk. Format JPG / PNG / WEBP, maksimal 5 MB.</p>
                <div id="mainImagePreview" class="mb-3"></div>
                <label class="pm-upload bg-surface-subtle border-border hover:border-primary">
                    <div class="mx-auto w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center mb-2">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
                    </div>
                    <span class="block text-sm font-bold text-text">Pilih foto utama</span>
                    <span class="block text-[11px] text-muted mt-1">Pilih satu gambar untuk foto utama produk</span>
                    <input type="file" name="main_image" id="pf-main-image" accept="image/jpeg,image/png,image/webp" class="hidden">
                </label>
            </section>

            <div class="border-t border-border"></div>

            <section>
                <div class="flex items-center gap-2 mb-1">
                    <span class="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs font-bold">05</span>
                    <h3 class="text-sm font-bold text-text">Galeri Foto Produk</h3>
                </div>
                <p class="text-[11px] text-muted mb-3 ml-8">Maksimal 10 foto, format JPG / PNG / WEBP, maksimal 5 MB per foto.</p>

                <div id="existingImages" class="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-3"></div>

                <label class="pm-upload bg-surface-subtle border-border hover:border-primary">
                    <div class="mx-auto w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center mb-2">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 16V4m-4 4 4-4 4 4"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>
                    </div>
                    <span class="block text-sm font-bold text-text">Pilih atau tambahkan foto</span>
                    <span class="block text-[11px] text-muted mt-1">Klik untuk memilih beberapa gambar sekaligus</span>
                    <input type="file" name="images[]" id="pf-images" accept="image/jpeg,image/png,image/webp" multiple class="hidden">
                </label>
                <div id="newImages" class="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-3"></div>
            </section>

            <div class="border-t border-border"></div>

            <section>
                <label class="form-label" for="pf-status">Status Produk</label>
                <select class="form-input" name="status" id="pf-status">
                    <option value="active">Aktif — Produk tersedia</option>
                    <option value="inactive">Nonaktif — Produk tidak ditampilkan</option>
                </select>
            </section>

            <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                <button type="button" onclick="productCloseModal()" class="pm-btn btn btn-secondary">Batal</button>
                <button type="submit" id="productSaveButton" class="pm-btn btn btn-primary min-w-[150px]">
                    <span id="productSaveText">Simpan Produk</span>
                </button>
            </div>
        </form>
    </div>
</div>

<!-- PREVIEW DETAIL PRODUK -->
<div id="productPreviewModal" class="pm-preview-modal" aria-hidden="true">
    <div class="pm-preview-panel bg-surface text-text">
        <div class="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 bg-surface border-b border-border">
            <div><p class="text-[10px] font-extrabold tracking-widest text-primary">PRODUCT PREVIEW</p><h2 class="text-lg font-bold mt-1">Detail Produk</h2></div>
            <button type="button" id="productPreviewClose" class="w-9 h-9 rounded-xl bg-surface-subtle text-muted text-xl" aria-label="Tutup preview">×</button>
        </div>
        <div class="p-5 sm:p-6 space-y-5" id="productPreviewContent"></div>
    </div>
</div>

<script src="/master-admin/assets/js/products.js?v=<?= filemtime(__DIR__ . '/../assets/js/products.js') ?>" defer></script>

