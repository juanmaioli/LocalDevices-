document.addEventListener('DOMContentLoaded', () => {
    const btnScan = document.getElementById('btnScan');
    const loadingOverlay = document.getElementById('loading');
    const scanToast = new bootstrap.Toast(document.getElementById('scanToast'));
    const toastMessage = document.getElementById('toastMessage');
    const editModal = new bootstrap.Modal(document.getElementById('editModal'));
    const nmapModal = new bootstrap.Modal(document.getElementById('nmapModal'));
    const btnSaveDevice = document.getElementById('btnSaveDevice');
    const btnDeleteDevice = document.getElementById('btnDeleteDevice');
    const scanLogs = document.getElementById('scan-logs');
    const scanProgressText = document.getElementById('scan-progress-text');
    const nmapResults = document.getElementById('nmap-results');
    const toggleSwitch = document.querySelector('.theme-switch input[type="checkbox"]');

    let currentDevices = [];
    let table = null;
    let vendorChart = null;

    // Inicializar DataTable (Con Botones de Exportación)
    initDataTable();

    // --- Gestión de Temas ---
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        if (currentTheme === 'light-mode') {
            document.body.classList.add('light-mode');
            toggleSwitch.checked = true;
        }
    }

    toggleSwitch.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.add('light-mode');
            localStorage.setItem('theme', 'light-mode');
        } else {
            document.body.classList.remove('light-mode');
            localStorage.setItem('theme', 'dark-mode');
        }
        updateDashboard(); // Refrescar colores del gráfico
    });

    // Limpiar modal de Nmap al cerrar
    document.getElementById('nmapModal').addEventListener('hidden.bs.modal', () => {
        nmapResults.innerHTML = '';
    });

    // Cargar dispositivos al iniciar
    fetchDevices();

    // Convertir Hostname a minúsculas automáticamente mientras se escribe
    document.getElementById('edit-hostname').addEventListener('input', function() {
        this.value = this.value.toLowerCase();
    });

    function initDataTable() {
        table = $('#devicesTable').DataTable({
            language: {
                url: 'https://cdn.datatables.net/plug-ins/1.13.7/i18n/es-ES.json'
            },
            pageLength: 100,
            lengthChange: false,
            dom: 'Bfrtip', // Añadir contenedor de botones
            buttons: [
                { extend: 'copy', className: 'btn btn-sm', text: '<i class="bi bi-clipboard"></i> Copiar' },
                { extend: 'csv', className: 'btn btn-sm', text: '<i class="bi bi-file-earmark-spreadsheet"></i> CSV' },
                { extend: 'excel', className: 'btn btn-sm', text: '<i class="bi bi-file-earmark-excel"></i> Excel' },
                { extend: 'pdf', className: 'btn btn-sm', text: '<i class="bi bi-file-earmark-pdf"></i> PDF' }
            ],
            order: [[2, 'asc']], 
            columnDefs: [
                { targets: [0, 6, 7], orderable: false },
                { targets: 7, className: 'text-end text-nowrap' },
                { targets: 6, className: 'text-center' },
                { targets: 0, className: 'text-center' }
            ],
            responsive: true
        });
    }

    // --- Dashboard Logic ---
    function updateDashboard() {
        const total = currentDevices.length;
        const online = currentDevices.filter(d => d.ld_status === 'online' || d.ld_status === 'nuevo').length;
        
        document.getElementById('stat-total').textContent = total;
        document.getElementById('stat-online').textContent = online;

        // Contar por fabricantes (Top 5)
        const vendors = {};
        currentDevices.forEach(d => {
            const v = d.ld_vendor || 'Desconocido';
            vendors[v] = (vendors[v] || 0) + 1;
        });

        const sortedVendors = Object.entries(vendors)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        const labels = sortedVendors.map(v => v[0]);
        const data = sortedVendors.map(v => v[1]);

        const isLight = document.body.classList.contains('light-mode');
        const textColor = isLight ? '#212529' : '#c9d1d9';

        if (vendorChart) vendorChart.destroy();
        
        const ctx = document.getElementById('vendorChart').getContext('2d');
        vendorChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Equipos',
                    data: data,
                    backgroundColor: '#2496ed',
                    borderRadius: 5
                }]
            },
            options: {
                indexAxis: 'y',
                plugins: {
                    legend: { display: false },
                    title: { display: true, text: 'Top 5 Fabricantes', color: textColor, font: { size: 12 } }
                },
                scales: {
                    x: { ticks: { color: textColor, stepSize: 1 }, grid: { display: false } },
                    y: { ticks: { color: textColor }, grid: { display: false } }
                },
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    // Evento de escaneo
    btnScan.addEventListener('click', async () => {
        showLoading(true);
        scanLogs.innerHTML = '';
        addLog('Iniciando motor de descubrimiento...');
        
        try {
            await new Promise(r => setTimeout(r, 600));
            addLog('Identificando interfaces de red físicas...');
            const response = await fetch('/api/scan', { method: 'POST' });
            const data = await response.json();
            
            if (response.ok) {
                toastMessage.textContent = `✅ Escaneo finalizado: ${data.count} dispositivos encontrados.`;
                scanToast.show();
                fetchDevices();
            } else {
                throw new Error(data.error || 'Error desconocido');
            }
        } catch (error) {
            alert('Error al escanear: ' + error.message);
        } finally {
            setTimeout(() => { showLoading(false); }, 1000);
        }
    });

    function addLog(message, type = 'info') {
        const time = new Date().toLocaleTimeString('es-AR', { hour12: false });
        const div = document.createElement('div');
        div.className = `mb-1 ${type === 'error' ? 'text-danger' : 'text-success'}`;
        div.innerHTML = `<span class="text-white-50">[${time}]</span> > ${message}`;
        scanLogs.appendChild(div);
    }

    async function copyToClipboard(text) {
        if (!text) return;
        text = text.trim();

        // 1. Intentar con API moderna
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (err) {}
        }

        // 2. Fallback con execCommand (Requiere elemento visible en algunos navegadores)
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "0";
        textArea.style.top = "0";
        textArea.style.opacity = "0.1"; // Un poco visible para engañar al navegador
        textArea.style.width = "1px";
        textArea.style.height = "1px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        let successful = false;
        try {
            successful = document.execCommand('copy');
        } catch (err) {}
        
        document.body.removeChild(textArea);
        if (successful) return true;

        // 3. ÚLTIMO RECURSO: Prompt manual (Inalcanzable por bloqueos de seguridad)
        window.prompt("Copiado automático bloqueado por el navegador (HTTP).\nPresione Ctrl+C y luego Enter:", text);
        return true;
    }

    $(document).on('click', '.btn-copy', function() {
        const $btn = $(this);
        const originalHtml = $btn.html();
        const targetId = $btn.data('target');
        const element = document.getElementById(targetId);
        
        if (!element) return;
        const text = element.textContent;
        
        copyToClipboard(text).then(() => {
            $btn.html('<i class="bi bi-check2 text-success"></i>');
            setTimeout(() => { $btn.html(originalHtml); }, 2000);
        });
    });

    $(document).on('click', '.btn-edit, .clickable-name', function() {
        const mac = $(this).data('mac');
        const device = currentDevices.find(d => d.ld_mac === mac);
        if (device) openEditModal(device);
    });

    $(document).on('click', '.btn-nmap', async function() {
        const ip = $(this).data('ip');
        nmapResults.textContent = `Ejecutando nmap sobre ${ip}...`;
        nmapModal.show();
        try {
            const response = await fetch('/api/nmap', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ip })
            });
            const data = await response.json();
            if (response.ok) nmapResults.textContent = data.output ?? '';
        } catch (error) {
            nmapResults.textContent = `Error: ${error.message}`;
        }
    });

    btnSaveDevice.addEventListener('click', async () => {
        const mac = document.getElementById('edit-mac').value;
        const updatedData = {
            ld_ip: document.getElementById('edit-ip').value,
            ld_hostname: document.getElementById('edit-hostname').value.toLowerCase(),
            ld_name: document.getElementById('edit-name').value,
            ld_vendor: document.getElementById('edit-vendor').value,
            ld_model: document.getElementById('edit-model').value,
            ld_status: document.getElementById('edit-status').value,
            ld_group: document.getElementById('edit-group').value,
            ld_icon: document.getElementById('edit-icon').value || '📺'
        };
        try {
            const response = await fetch(`/api/devices/${mac}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedData)
            });
            if (response.ok) {
                editModal.hide();
                fetchDevices();
            }
        } catch (error) { alert(error.message); }
    });

    btnDeleteDevice.addEventListener('click', async () => {
        const mac = document.getElementById('edit-mac').value;
        if (!confirm(`¿Borrar registro?`)) return;
        try {
            const response = await fetch(`/api/devices/${mac}`, { method: 'DELETE' });
            if (response.ok) { editModal.hide(); fetchDevices(); }
        } catch (error) { alert(error.message); }
    });

    function openEditModal(dev) {
        document.getElementById('edit-mac').value = dev.ld_mac;
        document.getElementById('display-mac').textContent = dev.ld_mac;
        document.getElementById('edit-ip').value = dev.ld_ip;
        document.getElementById('display-ip').textContent = dev.ld_ip;
        document.getElementById('edit-hostname').value = dev.ld_hostname || '';
        document.getElementById('edit-name').value = dev.ld_name || '';
        document.getElementById('edit-vendor').value = dev.ld_vendor || '';
        document.getElementById('edit-model').value = dev.ld_model || '';
        document.getElementById('edit-status').value = dev.ld_status || '';
        document.getElementById('edit-group').value = dev.ld_group || '';
        document.getElementById('edit-icon').value = dev.ld_icon || '📺';
        editModal.show();
    }

    async function fetchDevices() {
        try {
            const response = await fetch('/api/devices');
            currentDevices = await response.json();
            renderDevices(currentDevices);
            updateDashboard();
        } catch (error) { console.error(error); }
    }

    function renderDevices(devices) {
        table.clear();
        devices.forEach(dev => {
            let statusClass = 'bg-danger';
            let statusLabel = 'OFFLINE';
            if (dev.ld_status === 'online') { statusClass = 'bg-success'; statusLabel = 'ONLINE'; }
            else if (dev.ld_status === 'nuevo') { statusClass = 'bg-primary'; statusLabel = 'NUEVO'; }

            const ipOrder = dev.ld_ip.split('.').map(num => num.padStart(3, '0')).join('');
            table.row.add([
                `<div style="font-size: 3rem;">${dev.ld_icon || '📺'}</div>`,
                `<div class="clickable-name" style="cursor: pointer;" data-mac="${dev.ld_mac}">
                    <div class="fw-bold text-white">${dev.ld_name || 'Sin nombre'}</div>
                    <div class="small" style="color: #8b949e;">${dev.ld_hostname || ''}</div>
                </div>`,
                `<div class="d-flex align-items-center gap-2">
                    <span style="display:none;">${ipOrder}</span>
                    <span class="text-white">${dev.ld_ip}</span>
                    <button class="btn btn-link p-0 text-info btn-copy" data-text="${dev.ld_ip}"><i class="bi bi-clipboard" style="font-size: 0.8rem;"></i></button>
                </div>`,
                `<div class="d-flex align-items-center gap-2">
                    <span class="mac-text text-white">${dev.ld_mac}</span>
                    <button class="btn btn-link p-0 text-info btn-copy" data-text="${dev.ld_mac}"><i class="bi bi-clipboard" style="font-size: 0.8rem;"></i></button>
                </div>`,
                `<span class="text-white">${dev.ld_vendor || 'Desconocido'}</span>`,
                `<span class="text-white small">${formatDate(dev.ld_first_seen)}</span>`,
                `<span class="badge ${statusClass}" style="min-width: 70px;">${statusLabel}</span>`,
                `<div class="d-flex gap-2">
                    <button class="btn btn-outline-info btn-sm btn-nmap" data-ip="${dev.ld_ip}"><i class="bi bi-shield-shaded"></i></button>
                    <button class="btn btn-outline-light btn-sm btn-edit" data-mac="${dev.ld_mac}"><i class="bi bi-pencil"></i></button>
                </div>`
            ]);
        });
        table.draw();
    }

    function showLoading(show) { loadingOverlay.style.display = show ? 'flex' : 'none'; btnScan.disabled = show; }

    function formatDate(dateStr) {
        if (!dateStr) return 'Nunca';
        const date = new Date(dateStr);
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        const hh = String(date.getHours()).padStart(2, '0');
        const mm = String(date.getMinutes()).padStart(2, '0');
        return `${y}${m}${d} ${hh}:${mm}`;
    }
});
