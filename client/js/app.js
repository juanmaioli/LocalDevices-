document.addEventListener('DOMContentLoaded', () => {
    const deviceList = document.getElementById('device-list');
    const btnScan = document.getElementById('btnScan');
    const loadingOverlay = document.getElementById('loading');
    const scanToast = new bootstrap.Toast(document.getElementById('scanToast'));
    const toastMessage = document.getElementById('toastMessage');

    // Cargar dispositivos al iniciar
    fetchDevices();

    // Evento de escaneo
    btnScan.addEventListener('click', async () => {
        showLoading(true);
        try {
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
            showLoading(false);
        }
    });

    async function fetchDevices() {
        try {
            const response = await fetch('/api/devices');
            const devices = await response.json();
            renderDevices(devices);
        } catch (error) {
            console.error('Error cargando dispositivos:', error);
            deviceList.innerHTML = '<div class="col-12 text-center text-danger">Error al cargar el historial.</div>';
        }
    }

    function renderDevices(devices) {
        if (devices.length === 0) {
            deviceList.innerHTML = '<div class="col-12 text-center mt-5 text-muted">No hay dispositivos en el historial. ¡Hacé tu primer escaneo!</div>';
            return;
        }

        deviceList.innerHTML = devices.map(dev => `
            <div class="col-12">
                <div class="card shadow-sm">
                    <div class="card-body d-flex align-items-center">
                        <div class="flex-shrink-0 me-3">
                            <i class="bi bi-cpu h2 text-success"></i>
                        </div>
                        <div class="flex-grow-1">
                            <div class="d-flex justify-content-between align-items-start">
                                <h5 class="card-title mb-1">${dev.ld_hostname || 'Dispositivo sin nombre'}</h5>
                                <span class="badge vendor-badge">${dev.ld_vendor}</span>
                            </div>
                            <p class="card-text mb-0 small">
                                <span class="text-info">${dev.ld_ip}</span> | 
                                <span class="mac-text">${dev.ld_mac}</span>
                            </p>
                            <p class="card-text small text-muted mt-1">
                                <i class="bi bi-clock"></i> Visto por última vez: ${formatDate(dev.ld_last_seen)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    function showLoading(show) {
        loadingOverlay.style.display = show ? 'flex' : 'none';
        btnScan.disabled = show;
    }

    function formatDate(dateStr) {
        if (!dateStr) return 'Nunca';
        const date = new Date(dateStr);
        return date.toLocaleString('es-AR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
});
