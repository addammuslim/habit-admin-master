<?php
require_once __DIR__ . '/../backend/web-settings.php';
?>
<div class="space-y-6">

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white">
                Master Website Settings
            </h1>
            <p class="text-xs text-slate-500">
                Configure global website settings, branding, SEO and integrations.
            </p>
        </div>

        <button type="submit" form="webSettingsForm" name="save_settings"
            value="1" class="btn btn-primary btn-sm">
            Save Changes
        </button>
    </div>

    <?php if ($successMessage): ?>
        <div id="ws-success-alert" class="p-3 rounded-lg bg-emerald-100 text-emerald-700 text-sm">
            <?= htmlspecialchars($successMessage) ?>
        </div>
    <?php endif; ?>

    <?php if ($errorMessage): ?>
        <div id="ws-error-alert" class="p-3 rounded-lg bg-red-100 text-red-700 text-sm">
            <?= htmlspecialchars($errorMessage) ?>
        </div>
    <?php endif; ?>

    <form method="POST" action="pages/settings.php" id="webSettingsForm">

        <input type="hidden" name="csrf_token"
            value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">

        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

            <!-- NAVIGATION -->
            <div class="card p-2 flex flex-col space-y-1 lg:col-span-1">

                <?php
                $tabs = [
                    'general' => 'General',
                    'branding' => 'Branding & Theme',
                    'seo' => 'SEO & Metadata',
                    'social' => 'Social Media',
                    'contact' => 'Contact Info',
                    'business' => 'Business Profile',
                    'commerce' => 'Commerce & Tax',
                    'shipping' => 'Shipping Rules',
                    'payment' => 'Payment Gateways',
                    'analytics' => 'Analytics & Pixels',
                    'email' => 'Email SMTP',
                    'security' => 'Security & Maintenance'
                ];
                ?>

                <?php $first = true; ?>
                <?php foreach ($tabs as $id => $label): ?>

                    <button type="button"
                        class="settings-nav-btn text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all <?= $first ? 'bg-primary text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400' ?>"
                        data-tab="tab-<?= $id ?>">
                        <?= $label ?>
                    </button>

                    <?php $first = false; ?>
                <?php endforeach; ?>

            </div>

            <!-- SETTINGS CONTENT -->
            <div class="card p-6 lg:col-span-3 space-y-6">

                <!-- GENERAL -->
                <div id="tab-general" class="settings-panel space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        General Settings
                    </h2>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <div>
                            <label class="form-label">Website Name</label>
                            <input type="text" name="settings[site_name]"
                                class="form-input"
                                value="<?= ws_value('site_name') ?>">
                        </div>

                        <div>
                            <label class="form-label">Website URL</label>
                            <input type="url" name="settings[site_url]"
                                class="form-input"
                                value="<?= ws_value('site_url') ?>">
                        </div>

                    </div>

                    <div>
                        <label class="form-label">Website Tagline & Description</label>
                        <textarea name="settings[site_tagline]"
                            class="form-textarea h-20"><?= ws_value('site_tagline') ?></textarea>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">

                        <div>
                            <label class="form-label">Default Language</label>
                            <select name="settings[site_language]" class="form-select">
                                <option value="id_ID" <?= ws_select('site_language', 'id_ID', 'id_ID') ?>>Indonesian</option>
                                <option value="en_US" <?= ws_select('site_language', 'en_US') ?>>English</option>
                            </select>
                        </div>

                        <div>
                            <label class="form-label">Default Currency</label>
                            <select name="settings[site_currency]" class="form-select">
                                <option value="IDR" <?= ws_select('site_currency', 'IDR', 'IDR') ?>>IDR (Rp)</option>
                                <option value="USD" <?= ws_select('site_currency', 'USD') ?>>USD ($)</option>
                                <option value="EUR" <?= ws_select('site_currency', 'EUR') ?>>EUR (€)</option>
                            </select>
                        </div>

                        <div>
                            <label class="form-label">Timezone</label>
                            <select name="settings[site_timezone]" class="form-select">
                                <option value="Asia/Jakarta" <?= ws_select('site_timezone', 'Asia/Jakarta', 'Asia/Jakarta') ?>>Asia/Jakarta</option>
                                <option value="Asia/Makassar" <?= ws_select('site_timezone', 'Asia/Makassar') ?>>Asia/Makassar</option>
                                <option value="Asia/Jayapura" <?= ws_select('site_timezone', 'Asia/Jayapura') ?>>Asia/Jayapura</option>
                            </select>
                        </div>

                    </div>
                </div>

                <!-- BRANDING -->
                <div id="tab-branding" class="settings-panel hidden space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        Branding & Color Theme
                    </h2>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <div>
                            <label class="form-label">Primary Brand Color</label>
                            <input type="color" name="settings[primary_color]"
                                class="form-input h-12"
                                value="<?= ws_value('primary_color', '#2563eb') ?>">
                        </div>

                        <div>
                            <label class="form-label">Secondary Color</label>
                            <input type="color" name="settings[secondary_color]"
                                class="form-input h-12"
                                value="<?= ws_value('secondary_color', '#64748b') ?>">
                        </div>

                    </div>

                    <p class="text-xs text-slate-500">
                        Logo dan favicon belum termasuk fitur upload pada versi ini.
                    </p>

                </div>

                <!-- SEO -->
                <div id="tab-seo" class="settings-panel hidden space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        SEO & Metadata
                    </h2>

                    <div>
                        <label class="form-label">Default Meta Title</label>
                        <input type="text" name="settings[meta_title]"
                            class="form-input"
                            value="<?= ws_value('meta_title') ?>">
                    </div>

                    <div>
                        <label class="form-label">Default Meta Description</label>
                        <textarea name="settings[meta_description]"
                            class="form-textarea h-20"><?= ws_value('meta_description') ?></textarea>
                    </div>

                </div>

                <!-- SOCIAL -->
                <div id="tab-social" class="settings-panel hidden space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        Social Channels
                    </h2>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <div>
                            <label class="form-label">Instagram</label>
                            <input type="text" name="settings[instagram_url]"
                                class="form-input"
                                value="<?= ws_value('instagram_url') ?>">
                        </div>

                        <div>
                            <label class="form-label">TikTok</label>
                            <input type="text" name="settings[tiktok_url]"
                                class="form-input"
                                value="<?= ws_value('tiktok_url') ?>">
                        </div>

                        <div>
                            <label class="form-label">WhatsApp Business</label>
                            <input type="text" name="settings[whatsapp_number]"
                                class="form-input"
                                value="<?= ws_value('whatsapp_number') ?>">
                        </div>

                        <div>
                            <label class="form-label">YouTube</label>
                            <input type="text" name="settings[youtube_url]"
                                class="form-input"
                                value="<?= ws_value('youtube_url') ?>">
                        </div>

                    </div>
                </div>

                <!-- CONTACT -->
                <div id="tab-contact" class="settings-panel hidden space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        Contact Information
                    </h2>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <div>
                            <label class="form-label">Support Email</label>
                            <input type="email" name="settings[contact_email]"
                                class="form-input"
                                value="<?= ws_value('contact_email') ?>">
                        </div>

                        <div>
                            <label class="form-label">Customer Service Phone</label>
                            <input type="text" name="settings[contact_phone]"
                                class="form-input"
                                value="<?= ws_value('contact_phone') ?>">
                        </div>

                    </div>

                    <div>
                        <label class="form-label">Office Address</label>
                        <textarea name="settings[contact_address]"
                            class="form-textarea h-20"><?= ws_value('contact_address') ?></textarea>
                    </div>

                </div>

                <!-- BUSINESS -->
                <div id="tab-business" class="settings-panel hidden space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        Business & Legal Registration
                    </h2>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <div>
                            <label class="form-label">Legal Corporate Entity</label>
                            <input type="text" name="settings[business_name]"
                                class="form-input"
                                value="<?= ws_value('business_name') ?>">
                        </div>

                        <div>
                            <label class="form-label">Tax ID (NPWP)</label>
                            <input type="text" name="settings[business_npwp]"
                                class="form-input"
                                value="<?= ws_value('business_npwp') ?>">
                        </div>

                    </div>
                </div>

                <!-- COMMERCE -->
                <div id="tab-commerce" class="settings-panel hidden space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        Commerce & Order Configurations
                    </h2>

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">

                        <div>
                            <label class="form-label">Order Prefix</label>
                            <input type="text" name="settings[order_prefix]"
                                class="form-input"
                                value="<?= ws_value('order_prefix', 'ORD') ?>">
                        </div>

                        <div>
                            <label class="form-label">VAT / PPN Rate (%)</label>
                            <input type="number" step="0.01"
                                name="settings[tax_rate]"
                                class="form-input"
                                value="<?= ws_value('tax_rate', '11') ?>">
                        </div>

                        <div>
                            <label class="form-label">Minimum Order (Rp)</label>
                            <input type="number" name="settings[minimum_order]"
                                class="form-input"
                                value="<?= ws_value('minimum_order', '0') ?>">
                        </div>

                    </div>
                </div>

                <!-- SHIPPING -->
                <div id="tab-shipping" class="settings-panel hidden space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        Shipping Logistics & Couriers
                    </h2>

                    <?php
                    $shipping = [
                        'shipping_jne' => 'JNE Express',
                        'shipping_sicepat' => 'SiCepat Ekspres',
                        'shipping_instant' => 'GoSend / GrabExpress'
                    ];
                    ?>

                    <?php foreach ($shipping as $key => $label): ?>
                        <label class="flex items-center gap-3 p-3 rounded-lg border border-border cursor-pointer">
                            <input type="hidden" name="settings[<?= $key ?>]" value="0">
                            <input type="checkbox" name="settings[<?= $key ?>]"
                                value="1" <?= ws_checked($key, '1') ?>>
                            <span class="text-sm"><?= $label ?></span>
                        </label>
                    <?php endforeach; ?>

                </div>

                <!-- PAYMENT -->
                <div id="tab-payment" class="settings-panel hidden space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        Payment Gateway Integration
                    </h2>

                    <div class="p-4 border border-border rounded-xl space-y-3">
                        <div class="font-bold">Midtrans Snap - PHP Native</div>

                        <p class="text-xs text-slate-500">
                            Konfigurasi API Key Midtrans disimpan terpisah di server.
                            Jangan menyimpan Server Key di tabel web_settings.
                        </p>

                        <p class="text-xs text-slate-500">
                            Fitur penyimpanan dan pengujian Midtrans memerlukan
                            endpoint konfigurasi tersendiri.
                        </p>
                    </div>

                    <div class="space-y-2">

                        <h3 class="font-semibold text-sm">
                            Payment Channels
                        </h3>

                        <?php
                        $channels = [
                            'payment_qris' => 'QRIS',
                            'payment_gopay' => 'GoPay',
                            'payment_shopeepay' => 'ShopeePay',
                            'payment_bca_va' => 'BCA Virtual Account',
                            'payment_bni_va' => 'BNI Virtual Account',
                            'payment_bri_va' => 'BRI Virtual Account',
                            'payment_permata_va' => 'Permata VA',
                            'payment_echannel' => 'Mandiri Bill Payment',
                            'payment_credit_card' => 'Kartu Kredit / Debit',
                            'payment_indomaret' => 'Indomaret',
                            'payment_alfamart' => 'Alfamart'
                        ];
                        ?>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">

                            <?php foreach ($channels as $key => $label): ?>

                                <label class="flex items-center gap-2 p-3 border border-border rounded-lg cursor-pointer">
                                    <input type="hidden" name="settings[<?= $key ?>]" value="0">
                                    <input type="checkbox"
                                        name="settings[<?= $key ?>]"
                                        value="1"
                                        <?= ws_checked($key, '1') ?>>
                                    <span class="text-xs"><?= $label ?></span>
                                </label>

                            <?php endforeach; ?>

                        </div>
                    </div>

                    <div>
                        <label class="form-label">Bank Transfer Information</label>
                        <input type="text" name="settings[bank_transfer_info]"
                            class="form-input"
                            value="<?= ws_value('bank_transfer_info') ?>">
                    </div>

                </div>

                <!-- ANALYTICS -->
                <div id="tab-analytics" class="settings-panel hidden space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        Tracking Pixels & Analytics
                    </h2>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <div>
                            <label class="form-label">Google Analytics 4 ID</label>
                            <input type="text" name="settings[google_analytics_id]"
                                class="form-input"
                                value="<?= ws_value('google_analytics_id') ?>">
                        </div>

                        <div>
                            <label class="form-label">Meta Pixel ID</label>
                            <input type="text" name="settings[meta_pixel_id]"
                                class="form-input"
                                value="<?= ws_value('meta_pixel_id') ?>">
                        </div>

                    </div>
                </div>

                <!-- EMAIL -->
                <div id="tab-email" class="settings-panel hidden space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        Transactional Email (SMTP)
                    </h2>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <div>
                            <label class="form-label">SMTP Host</label>
                            <input type="text" name="settings[smtp_host]"
                                class="form-input"
                                value="<?= ws_value('smtp_host') ?>">
                        </div>

                        <div>
                            <label class="form-label">SMTP Port</label>
                            <input type="number" name="settings[smtp_port]"
                                class="form-input"
                                value="<?= ws_value('smtp_port', '587') ?>">
                        </div>

                    </div>
                </div>

                <!-- SECURITY -->
                <div id="tab-security" class="settings-panel hidden space-y-4">

                    <h2 class="font-bold border-b border-border pb-2">
                        Security & Maintenance
                    </h2>

                    <label class="flex items-center justify-between p-3 rounded-lg border border-border">
                        <div>
                            <div class="font-bold text-sm">Maintenance Mode</div>
                            <div class="text-xs text-slate-500">
                                Mengaktifkan mode maintenance website.
                            </div>
                        </div>

                        <input type="hidden" name="settings[maintenance_mode]" value="0">
                        <input type="checkbox"
                            name="settings[maintenance_mode]"
                            value="1"
                            <?= ws_checked('maintenance_mode') ?>>
                    </label>

                    <label class="flex items-center justify-between p-3 rounded-lg border border-border">
                        <div>
                            <div class="font-bold text-sm">Force Two-Factor Authentication</div>
                            <div class="text-xs text-slate-500">
                                Pengaturan kewajiban 2FA untuk admin.
                            </div>
                        </div>

                        <input type="hidden" name="settings[force_2fa]" value="0">
                        <input type="checkbox"
                            name="settings[force_2fa]"
                            value="1"
                            <?= ws_checked('force_2fa') ?>>
                    </label>

                </div>

            </div>
        </div>

        <div class="flex justify-end mt-6">
            <button type="submit" name="save_settings" value="1"
                class="btn btn-primary">
                Save All Settings
            </button>
        </div>

    </form>
</div>

<script>
(function () {
    const form = document.getElementById('webSettingsForm');
    const navButtons = document.querySelectorAll('.settings-nav-btn');
    const panels = document.querySelectorAll('.settings-panel');

    function activateTab(tabId) {
        if (!tabId) return;
        panels.forEach(function (panel) {
            panel.classList.add('hidden');
        });
        navButtons.forEach(function (nav) {
            const isTarget = nav.dataset.tab === tabId;
            nav.classList.toggle('bg-primary', isTarget);
            nav.classList.toggle('text-white', isTarget);
            nav.classList.toggle('shadow-sm', isTarget);
            nav.classList.toggle('text-slate-600', !isTarget);
        });
        const activePanel = document.getElementById(tabId);
        if (activePanel) {
            activePanel.classList.remove('hidden');
        }
        window.__auraActiveSettingsTab = tabId;
    }

    navButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            activateTab(this.dataset.tab);
        });
    });

    if (window.__auraActiveSettingsTab) {
        activateTab(window.__auraActiveSettingsTab);
    }

    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();

            const submitButtons = document.querySelectorAll('button[type="submit"][form="webSettingsForm"], #webSettingsForm button[type="submit"]');
            submitButtons.forEach(function (btn) {
                btn.disabled = true;
                btn.dataset.origText = btn.textContent;
                btn.textContent = 'Menyimpan...';
            });

            const formData = new FormData(form);
            formData.set('save_settings', '1');

            const targetUrl = (window.AuraUtils && typeof window.AuraUtils.resolveAppUrl === 'function')
                ? window.AuraUtils.resolveAppUrl('pages/settings.php')
                : 'pages/settings.php';

            fetch(targetUrl, {
                method: 'POST',
                body: formData,
                cache: 'no-store'
            })
                .then(function (res) {
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    return res.text();
                })
                .then(function (html) {
                    const host = document.getElementById('app-main-content');
                    if (host && window.jQuery) {
                        window.jQuery(host).html(html);
                    } else if (host) {
                        host.innerHTML = html;
                    }
                    if (window.AuraUtils && typeof window.AuraUtils.showToast === 'function') {
                        const errEl = document.getElementById('ws-error-alert');
                        const okEl = document.getElementById('ws-success-alert');
                        const hasError = Boolean(errEl);
                        window.AuraUtils.showToast({
                            title: hasError ? 'Gagal Menyimpan' : 'Settings Tersimpan',
                            message: hasError
                                ? (errEl.textContent || '').trim()
                                : ((okEl && okEl.textContent.trim()) || 'Pengaturan berhasil diperbarui ke database.'),
                            type: hasError ? 'danger' : 'success'
                        });
                    }
                })
                .catch(function (err) {
                    submitButtons.forEach(function (btn) {
                        btn.disabled = false;
                        if (btn.dataset.origText) btn.textContent = btn.dataset.origText;
                    });
                    if (window.AuraUtils && typeof window.AuraUtils.showToast === 'function') {
                        window.AuraUtils.showToast({
                            title: 'Error',
                            message: 'Gagal mengirim pengaturan: ' + err.message,
                            type: 'danger'
                        });
                    }
                });
        });
    }
})();
</script>