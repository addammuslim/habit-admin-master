
(function () {
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');

    if (!modal || !form || modal.dataset.initialized === '1') return;
    modal.dataset.initialized = '1';

    const imageInput = document.getElementById('pf-images');
    const mainImageInput = document.getElementById('pf-main-image');
    const mainImagePreview = document.getElementById('mainImagePreview');
    const existingImages = document.getElementById('existingImages');
    const newImages = document.getElementById('newImages');
    const saveButton = document.getElementById('productSaveButton');
    const saveText = document.getElementById('productSaveText');

    const previousBodyOverflow = { value: '' };
    const baseUrl = '/master-admin/';

    const previewModal = document.getElementById('productPreviewModal');
    const previewContent = document.getElementById('productPreviewContent');

    const csrfInput = form.querySelector('[name="csrf_token"]');
    const csrfToken = csrfInput ? csrfInput.value : '';

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, function (char) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            }[char];
        });
    }

    function productImageUrl(path) {
        return baseUrl + String(path || '').replace(/^\/+/, '');
    }

    function confirmPopup(options) {
        if (window.AuraUtils && typeof window.AuraUtils.confirmAction === 'function') {
            window.AuraUtils.confirmAction({
                title: options.title || 'Konfirmasi',
                message: options.message || '',
                confirmText: options.confirmText || 'Ya, Lanjutkan',
                isDanger: Boolean(options.isDanger),
                onConfirm: options.onConfirm
            });
            return;
        }
        if (confirm(options.message || options.title || 'Lanjutkan?')) {
            if (typeof options.onConfirm === 'function') options.onConfirm();
        }
    }

    function notify(title, message, type) {
        if (window.AuraUtils && typeof window.AuraUtils.showToast === 'function') {
            window.AuraUtils.showToast({
                title: title || 'Informasi',
                message: String(message || ''),
                type: type || 'info'
            });
        } else {
            alert(message || title);
        }
    }

    async function reloadProductsContent() {
        const targetUrl = (window.AuraUtils && typeof window.AuraUtils.resolveAppUrl === 'function')
            ? window.AuraUtils.resolveAppUrl('pages/products.php')
            : baseUrl + 'pages/products.php';
        const res = await fetch(targetUrl, {
            cache: 'no-store',
            credentials: 'same-origin'
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const html = await res.text();
        const host = document.getElementById('app-main-content');
        if (host && window.jQuery) {
            window.jQuery(host).html(html);
        } else if (host) {
            host.innerHTML = html;
        }
    }
    function formatRupiah(value) {
        return 'Rp ' + Number(value || 0).toLocaleString('id-ID');
    }

    /* =====================================
       PRODUCT PREVIEW
    ===================================== */

    function openProductPreview(product) {
        if (!previewModal || !previewContent) return;

        const gallery = Array.isArray(product.gallery)
            ? product.gallery
            : [];

        const primaryGallery = gallery.find(function (img) {
            return Number(img.is_primary) === 1;
        });

        const mainImage = product.image ||
            (primaryGallery ? primaryGallery.image : '') ||
            '';

        const allImages = [];

        if (mainImage) {
            allImages.push(mainImage);
        }

        gallery.forEach(function (item) {
            if (item.image && !allImages.includes(item.image)) {
                allImages.push(item.image);
            }
        });

        const statusActive = product.status === 'active';

        const category = product.category_name ||
            product.category ||
            (product.category_id ? 'ID ' + product.category_id : '-');

        const imagesHtml = allImages.length
            ? allImages.map(function (path, index) {
                return `
                    <div class="pm-preview-thumb">
                        <img
                            src="${escapeHtml(productImageUrl(path))}"
                            alt="Foto produk ${index + 1}"
                            loading="lazy"
                        >
                        <span>Foto ${index + 1}</span>
                    </div>
                `;
            }).join('')
            : `
                <div class="pm-preview-empty">
                    Belum ada foto produk.
                </div>
            `;

        previewContent.innerHTML = `
            <section class="pm-preview-hero">

                <div class="pm-preview-main-photo">
                    ${
                        mainImage
                        ? `
                            <img
                                src="${escapeHtml(productImageUrl(mainImage))}"
                                alt="${escapeHtml(product.name || 'Foto produk')}"
                            >
                        `
                        : `
                            <div class="pm-preview-no-photo">
                                <span>▧</span>
                                <small>Foto belum tersedia</small>
                            </div>
                        `
                    }
                </div>

                <div class="pm-preview-summary">

                    <div class="pm-preview-tags">

                        <span class="pm-preview-status ${statusActive ? 'is-active' : 'is-inactive'}">
                            <i></i>
                            ${statusActive ? 'Aktif' : 'Nonaktif'}
                        </span>

                        <span class="pm-preview-sku">
                            SKU: ${escapeHtml(product.sku || '-')}
                        </span>

                    </div>

                    <h3>
                        ${escapeHtml(product.name || 'Produk tanpa nama')}
                    </h3>

                    <div class="pm-preview-selling-label">
                        Harga jual
                    </div>

                    <div class="pm-preview-selling-price">
                        ${formatRupiah(product.selling_price)}
                    </div>

                </div>

            </section>

            <section class="pm-preview-section">

                <div class="pm-preview-section-heading">
                    <div>
                        <h4>Informasi produk</h4>
                        <p>Ringkasan harga dan persediaan produk</p>
                    </div>
                </div>

                <div class="pm-preview-metrics">

                    <div class="pm-preview-metric">
                        <span>Harga beli</span>
                        <strong>
                            ${formatRupiah(product.purchase_price)}
                        </strong>
                    </div>

                    <div class="pm-preview-metric">
                        <span>Stok tersedia</span>
                        <strong>
                            ${Number(product.stock || 0).toLocaleString('id-ID')}
                            <small>${escapeHtml(product.unit || 'pcs')}</small>
                        </strong>
                    </div>

                    <div class="pm-preview-metric">
                        <span>Minimum stok</span>
                        <strong>
                            ${Number(product.min_stock || 0).toLocaleString('id-ID')}
                            <small>${escapeHtml(product.unit || 'pcs')}</small>
                        </strong>
                    </div>

                    <div class="pm-preview-metric">
                        <span>Kategori</span>
                        <strong>${escapeHtml(category)}</strong>
                    </div>

                </div>

            </section>

            <section class="pm-preview-section">

                <div class="pm-preview-section-heading">
                    <div>
                        <h4>Galeri produk</h4>
                        <p>${allImages.length} foto tersedia</p>
                    </div>
                </div>

                <div class="pm-preview-gallery">
                    ${imagesHtml}
                </div>

            </section>

            <section class="pm-preview-section pm-preview-description">

                <div class="pm-preview-section-heading">
                    <div>
                        <h4>Deskripsi produk</h4>
                        <p>Informasi lengkap mengenai produk</p>
                    </div>
                </div>

                <p>${escapeHtml(
                    product.description || 'Belum ada deskripsi produk.'
                ).replace(/\n/g, '<br>')}</p>

            </section>

            <div class="pm-preview-footer">

                <span>
                    Pastikan informasi produk selalu diperbarui.
                </span>

                <button
                    type="button"
                    class="pm-btn btn btn-primary"
                    id="previewEditButton"
                >
                    Edit Produk
                </button>

            </div>
        `;

        previewModal.classList.add('is-open');
        previewModal.setAttribute('aria-hidden', 'false');

        const editBtn = document.getElementById('previewEditButton');

        editBtn.addEventListener('click', function () {
            closeProductPreview();

            openEditProduct({
                dataset: {
                    product: JSON.stringify(product)
                }
            });
        });
    }

    function closeProductPreview() {
        if (!previewModal) return;

        previewModal.classList.remove('is-open');
        previewModal.setAttribute('aria-hidden', 'true');
    }

    /* =====================================
       EVENT PREVIEW / STATUS / DELETE
    ===================================== */

    const pmPage = document.querySelector('.pm-page') || document;
    pmPage.addEventListener('click', function (event) {
        const previewButton = event.target.closest('.product-preview-btn');

        if (previewButton) {
            try {
                openProductPreview(
                    JSON.parse(previewButton.dataset.product)
                );
            } catch (error) {
                console.error(error);
                notify('Gagal Membaca', 'Detail produk tidak dapat dibaca.', 'danger');
            }
        }

        const statusButton = event.target.closest('.product-status-btn');

        if (statusButton) {
            updateProductStatus(statusButton);
        }

        const deleteButton = event.target.closest('.product-delete-btn');

        if (deleteButton) {
            deleteProduct(deleteButton);
        }
    });

    const previewClose = document.getElementById('productPreviewClose');

    if (previewClose) {
        previewClose.addEventListener('click', closeProductPreview);
    }

    /* =====================================
       AJAX PRODUCT ACTION
    ===================================== */

    async function postProductAction(data) {
        const response = await fetch(
            baseUrl + 'backend/product-actions.php',
            {
                method: 'POST',
                body: data,
                credentials: 'same-origin'
            }
        );

        const raw = await response.text();

        let result;

        try {
            result = JSON.parse(raw);
        } catch (error) {
            throw new Error(
                'Respons server tidak valid: ' + raw.substring(0, 500)
            );
        }

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Permintaan gagal.');
        }

        return result;
    }

    /* =====================================
       DELETE PRODUCT
    ===================================== */

    function deleteProduct(button) {
        const productName = button.dataset.name || 'produk ini';

        confirmPopup({
            title: 'Hapus Produk?',
            message: 'Yakin ingin menghapus "' + productName + '" beserta seluruh foto produknya? Tindakan ini tidak dapat dibatalkan.',
            confirmText: 'Ya, Hapus Produk',
            isDanger: true,
            onConfirm: async function () {
                button.disabled = true;
                try {
                    const data = new FormData();
                    data.append('action', 'delete');
                    data.append('id', button.dataset.id);
                    data.append('csrf_token', csrfToken);

                    const result = await postProductAction(data);
                    notify('Produk Dihapus', result.message || 'Produk berhasil dihapus.', 'success');
                    await reloadProductsContent();
                } catch (error) {
                    notify('Gagal Menghapus', error.message || 'Gagal menghapus produk.', 'danger');
                    button.disabled = false;
                }
            }
        });
    }

    /* =====================================
       BULK PRODUCT SELECTION
    ===================================== */

    const selectAll = document.getElementById('productSelectAll');
    const selectedCount = document.getElementById('productSelectedCount');
    const bulkStatus = document.getElementById('bulkProductStatus');
    const bulkApply = document.getElementById('applyBulkProductStatus');

    function selectedProductIds() {
        return Array.from(
            document.querySelectorAll('.product-row-select:checked')
        ).map(input => input.value);
    }

    function refreshBulkSelection() {
        const boxes = Array.from(
            document.querySelectorAll('.product-row-select')
        );

        const selected = selectedProductIds();

        if (selectedCount) {
            selectedCount.textContent = selected.length + ' produk dipilih';
        }

        if (bulkApply) {
            bulkApply.disabled =
                selected.length === 0 ||
                !bulkStatus ||
                !bulkStatus.value;
        }

        if (selectAll) {
            selectAll.checked =
                boxes.length > 0 &&
                selected.length === boxes.length;

            selectAll.indeterminate =
                selected.length > 0 &&
                selected.length < boxes.length;
        }
    }

    if (selectAll) {
        selectAll.addEventListener('change', function () {
            document.querySelectorAll('.product-row-select').forEach(
                box => {
                    box.checked = selectAll.checked;
                }
            );

            refreshBulkSelection();
        });
    }

    document.addEventListener('change', function (event) {
        if (event.target.matches('.product-row-select')) {
            refreshBulkSelection();
        }
    });

    if (bulkStatus) {
        bulkStatus.addEventListener('change', refreshBulkSelection);
    }

    if (bulkApply) {
        bulkApply.addEventListener('click', async function () {
            const ids = selectedProductIds();
            const status = bulkStatus.value;

            if (!ids.length || !status) return;

            const statusLabel =
                status === 'active' ? 'Aktif' : 'Nonaktif';

            confirmPopup({
                title: 'Ubah Status Massal?',
                message: 'Ubah status ' + ids.length + ' produk terpilih menjadi ' + statusLabel + '?',
                confirmText: 'Ya, Terapkan',
                isDanger: false,
                onConfirm: async function () {
                    bulkApply.disabled = true;
                    bulkApply.textContent = 'Memproses...';

                    try {
                        const data = new FormData();
                        data.append('action', 'bulk_status');
                        data.append('status', status);
                        data.append('csrf_token', csrfToken);
                        ids.forEach(id => data.append('ids[]', id));

                        const result = await postProductAction(data);
                        notify('Status Diperbarui', result.message || 'Status produk berhasil diperbarui.', 'success');
                        await reloadProductsContent();
                    } catch (error) {
                        notify('Gagal Memperbarui', error.message || 'Gagal memperbarui status massal.', 'danger');
                    } finally {
                        bulkApply.textContent = 'Terapkan';
                        refreshBulkSelection();
                    }
                }
            });
        });
    }

    refreshBulkSelection();

    /* =====================================
       UPDATE PRODUCT STATUS
    ===================================== */

    async function updateProductStatus(button) {
        const currentStatus = button.dataset.status;

        const nextStatus =
            currentStatus === 'active' ? 'inactive' : 'active';

        button.disabled = true;

        try {
            const body = new FormData();

            body.append('action', 'update_status');
            body.append('id', button.dataset.id);
            body.append('status', nextStatus);
            body.append('csrf_token', csrfToken);

            const result = await postProductAction(body);

            button.dataset.status = nextStatus;

            button.classList.toggle(
                'is-active',
                nextStatus === 'active'
            );

            button.classList.toggle(
                'is-inactive',
                nextStatus === 'inactive'
            );

            const statusLabel = button.querySelector('.status-label');

            if (statusLabel) {
                statusLabel.textContent =
                    nextStatus === 'active' ? 'Aktif' : 'Nonaktif';
            }

            const row = button.closest('.product-row');

            if (row) {
                row.dataset.status = nextStatus;

                row.querySelectorAll('[data-product]').forEach(
                    function (actionButton) {
                        try {
                            const productData = JSON.parse(
                                actionButton.dataset.product
                            );

                            productData.status = nextStatus;

                            actionButton.dataset.product =
                                JSON.stringify(productData);

                        } catch (error) {}
                    }
                );
            }

            filterProducts();

        } catch (error) {
            notify('Gagal Memperbarui', error.message || 'Tidak dapat memperbarui status produk.', 'danger');

        } finally {
            button.disabled = false;
        }
    }

    /* =====================================
       PRODUCT MODAL
    ===================================== */

    document.querySelectorAll('body > #productModal').forEach(function (oldModal) {
        if (oldModal !== modal) oldModal.remove();
    });
    if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
    }

    function showModal() {
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');

        previousBodyOverflow.value =
            document.body.style.overflow;

        document.body.style.overflow = 'hidden';

        setTimeout(function () {
            const sku = document.getElementById('pf-sku');

            if (sku) sku.focus();
        }, 50);
    }

    window.productCloseModal = function () {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');

        document.body.style.overflow =
            previousBodyOverflow.value;
    };

    window.productOpenModal = function () {
        form.reset();

        document.getElementById('pf-id').value = '0';
        document.getElementById('pf-unit').value = 'pcs';
        document.getElementById('pf-min-stock').value = '5';
        document.getElementById('pf-status').value = 'active';

        document.getElementById('pf-sku').value =
            'SKU-' + Date.now().toString().slice(-8);

        document.getElementById('productModalTitle').textContent =
            'Tambah Produk';

        existingImages.innerHTML = '';
        newImages.innerHTML = '';

        imageInput.value = '';
        mainImageInput.value = '';

        mainImagePreview.innerHTML =
            '<p class="text-xs text-muted">Belum ada foto utama dipilih.</p>';

        showModal();
    };

    /* =====================================
       IMAGE TILE
    ===================================== */

    function makeImageTile(src, primary) {
        const wrapper = document.createElement('div');

        wrapper.className = 'pm-image-tile';

        const img = document.createElement('img');

        img.src = src;
        img.alt = 'Foto produk';

        wrapper.appendChild(img);

        if (primary) {
            const badge = document.createElement('span');

            badge.className = 'pm-image-badge';
            badge.textContent = 'FOTO UTAMA';

            wrapper.appendChild(badge);
        }

        return wrapper;
    }

    /* =====================================
       EDIT PRODUCT
    ===================================== */

    document.addEventListener('click', function (event) {
        const editButton = event.target.closest('.product-edit-btn');

        if (editButton) {
            openEditProduct(editButton);
        }
    });

    function openEditProduct(button) {
        let product;

        try {
            product = JSON.parse(button.dataset.product);
        } catch (error) {
            notify('Gagal Membaca', 'Data produk tidak dapat dibaca.', 'danger');
            return;
        }

        document.getElementById('pf-id').value = product.id;
        document.getElementById('pf-sku').value = product.sku || '';
        document.getElementById('pf-name').value = product.name || '';
        document.getElementById('pf-category').value =
            product.category_id ?? '';

        document.getElementById('pf-unit').value =
            product.unit || 'pcs';

        document.getElementById('pf-purchase').value =
            product.purchase_price || 0;

        document.getElementById('pf-selling').value =
            product.selling_price || 0;

        document.getElementById('pf-stock').value =
            product.stock || 0;

        document.getElementById('pf-min-stock').value =
            product.min_stock || 0;

        document.getElementById('pf-description').value =
            product.description || '';

        document.getElementById('pf-status').value =
            product.status || 'active';

        document.getElementById('productModalTitle').textContent =
            'Edit Produk';

        existingImages.innerHTML = '';
        newImages.innerHTML = '';

        imageInput.value = '';
        mainImageInput.value = '';

        const currentPrimary = (product.gallery || []).find(
            function (image) {
                return Number(image.is_primary) === 1;
            }
        );

        if (currentPrimary) {
            const primaryUrl =
                productImageUrl(currentPrimary.image || '');

            mainImagePreview.innerHTML = '';

            mainImagePreview.appendChild(
                makeImageTile(primaryUrl, true)
            );

            const note = document.createElement('p');

            note.className = 'text-[11px] text-muted mt-2';

            note.textContent =
                'Pilih file baru di bawah untuk mengganti foto utama saat ini.';

            mainImagePreview.appendChild(note);

        } else {
            mainImagePreview.innerHTML =
                '<p class="text-xs text-muted">Belum ada foto utama.</p>';
        }

        (product.gallery || []).forEach(function (image) {
            const imageUrl = productImageUrl(image.image || '');

            existingImages.appendChild(
                makeImageTile(
                    imageUrl,
                    Number(image.is_primary) === 1
                )
            );
        });

        showModal();
    }

    /* =====================================
       MAIN IMAGE VALIDATION
    ===================================== */

    mainImageInput.addEventListener('change', function () {
        mainImagePreview.innerHTML = '';

        const file = this.files && this.files[0];

        if (!file) return;

        if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
            notify('Format Tidak Valid', 'Format foto utama harus JPG, PNG, atau WEBP.', 'warning');
            this.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            notify('Ukuran Terlalu Besar', 'Ukuran foto utama maksimal 5 MB.', 'warning');
            this.value = '';
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            mainImagePreview.appendChild(
                makeImageTile(event.target.result, true)
            );
        };

        reader.readAsDataURL(file);
    });

    /* =====================================
       MULTIPLE IMAGE VALIDATION
    ===================================== */

    imageInput.addEventListener('change', function () {
        newImages.innerHTML = '';

        const files = Array.from(this.files || []);
        const currentCount = existingImages.children.length;

        if (currentCount + files.length > 10) {
            notify('Batas Foto', 'Jumlah foto lama dan foto baru maksimal 10.', 'warning');
            this.value = '';
            return;
        }

        let invalid = false;

        files.forEach(function (file) {
            if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
                notify('Format Tidak Valid', 'Format foto harus JPG, PNG, atau WEBP.', 'warning');
                invalid = true;
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                notify('Ukuran Terlalu Besar', 'Ukuran setiap foto maksimal 5 MB.', 'warning');
                invalid = true;
                return;
            }

            const reader = new FileReader();

            reader.onload = function (event) {
                newImages.appendChild(
                    makeImageTile(event.target.result, false)
                );
            };

            reader.readAsDataURL(file);
        });

        if (invalid) {
            this.value = '';
            newImages.innerHTML = '';
        }
    });

    /* =====================================
       SAVE PRODUCT
    ===================================== */

    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        if (!form.reportValidity()) return;

        saveButton.disabled = true;
        saveText.textContent = 'Menyimpan...';
        saveButton.style.opacity = '.7';

        try {
            const response = await fetch(
                baseUrl + 'backend/product-actions.php',
                {
                    method: 'POST',
                    body: new FormData(form),
                    credentials: 'same-origin',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest'
                    }
                }
            );

            const responseText = await response.text();

            let result;

            try {
                result = JSON.parse(responseText);

            } catch (parseError) {
                console.error(
                    'Respons server bukan JSON:',
                    responseText
                );

                throw new Error(
                    'Server mengirim respons tidak valid. HTTP ' +
                    response.status +
                    '. Detail: ' +
                    responseText.substring(0, 1000)
                );
            }

            if (!response.ok || !result.success) {
                notify('Gagal Menyimpan', result.message || 'Gagal menyimpan produk.', 'danger');
                return;
            }

            window.productCloseModal();
            notify('Produk Tersimpan', result.message || 'Produk berhasil disimpan.', 'success');
            await reloadProductsContent();

        } catch (error) {
            console.error('SAVE PRODUCT ERROR:', error);

            notify('Error Server', error.message || 'Terjadi kesalahan saat menghubungi server.', 'danger');

        } finally {
            saveButton.disabled = false;
            saveText.textContent = 'Simpan Produk';
            saveButton.style.opacity = '1';
        }
    });

    /* =====================================
       SEARCH AND FILTER
    ===================================== */

    const searchInput = document.getElementById('productSearch');
    const searchClear = document.getElementById('productSearchClear');
    const statusFilter = document.getElementById('productStatusFilter');
    const noResults = document.getElementById('productNoResults');
    const filterSummary = document.getElementById('productFilterSummary');

    function filterProducts() {
        if (!searchInput || !statusFilter) return;

        const query = searchInput.value
            .trim()
            .toLowerCase();

        if (searchClear) {
            searchClear.classList.toggle('hidden', query.length === 0);
        }

        const status = statusFilter.value;
        const rows = document.querySelectorAll('.product-row');

        let visible = 0;

        rows.forEach(function (row) {
            const rowName = String(row.dataset.name || '').toLowerCase();
            const rowSku = String(row.dataset.sku || '').toLowerCase();
            const rowText = String(row.textContent || '').toLowerCase();

            const matchesText =
                !query ||
                rowName.includes(query) ||
                rowSku.includes(query) ||
                rowText.includes(query);

            const matchesStatus =
                status === 'all' ||
                row.dataset.status === status;

            const show = matchesText && matchesStatus;

            row.style.display = show ? '' : 'none';
            if (!show) {
                const cb = row.querySelector('.product-row-select');
                if (cb && cb.checked) cb.checked = false;
            }

            if (show) visible++;
        });

        if (noResults) {
            noResults.classList.toggle('hidden', visible !== 0);
            noResults.style.display = visible === 0 ? '' : 'none';
        }

        if (filterSummary) {
            filterSummary.textContent = (query || status !== 'all')
                ? 'Menampilkan ' + visible + ' dari ' + rows.length + ' produk.'
                : 'Menampilkan ' + rows.length + ' produk.';
        }

        refreshBulkSelection();
    }

    if (searchInput) {
        searchInput.addEventListener('input', filterProducts);
    }

    if (searchClear && searchInput) {
        searchClear.addEventListener('click', function () {
            searchInput.value = '';
            filterProducts();
            searchInput.focus();
        });
    }

    if (statusFilter) {
        statusFilter.addEventListener('change', filterProducts);
    }

})();
