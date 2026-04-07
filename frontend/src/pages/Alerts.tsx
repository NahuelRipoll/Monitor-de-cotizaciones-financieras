import { useState, useEffect } from 'react';
import { getAlerts, createAlert, deleteAlert, toggleAlert } from '../api/client';
import type { Alert, AlertCreate } from '../types';
import SectionHeader from '../components/SectionHeader';

const ASSET_OPTIONS = [
  { type: 'dolar', symbols: ['blue', 'oficial', 'mep', 'ccl'] },
  { type: 'crypto', symbols: ['BTC', 'ETH', 'USDT', 'SOL', 'BNB'] },
  { type: 'stock', symbols: ['GGAL', 'YPF', 'PAMP', 'TXAR', 'BMA', 'LOMA', 'TECO2', 'ALUA'] },
];

const ASSET_LABELS: Record<string, string> = {
  dolar: 'Dólar',
  crypto: 'Crypto',
  stock: 'Acción',
};

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<AlertCreate>({
    asset_type: 'dolar',
    symbol: 'blue',
    condition: 'above',
    threshold: 0,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const symbols =
    ASSET_OPTIONS.find((a) => a.type === form.asset_type)?.symbols ?? [];

  async function load() {
    setLoading(true);
    try {
      setAlerts(await getAlerts());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const created = await createAlert(form);
      setAlerts((prev) => [created, ...prev]);
      setForm((f) => ({ ...f, threshold: 0 }));
    } catch {
      setError('Error al crear la alerta');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    await deleteAlert(id);
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }

  async function handleToggle(id: number) {
    const updated = await toggleAlert(id);
    setAlerts((prev) => prev.map((a) => (a.id === id ? updated : a)));
  }

  function handleTypeChange(type: string) {
    const symbols = ASSET_OPTIONS.find((a) => a.type === type)?.symbols ?? [];
    setForm((f) => ({ ...f, asset_type: type, symbol: symbols[0] ?? '' }));
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-8">
      <SectionHeader
        title="Alertas de Precio"
        subtitle="Recibe notificaciones cuando un activo supere o baje de un umbral"
      />

      {/* Formulario */}
      <form
        onSubmit={handleSubmit}
        className="bg-gray-800 rounded-xl border border-gray-700 p-5 space-y-4"
      >
        <h3 className="text-sm font-semibold text-white">Nueva Alerta</h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Activo</label>
            <select
              value={form.asset_type}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            >
              {ASSET_OPTIONS.map((a) => (
                <option key={a.type} value={a.type}>{ASSET_LABELS[a.type]}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1 block">Símbolo</label>
            <select
              value={form.symbol}
              onChange={(e) => setForm((f) => ({ ...f, symbol: e.target.value }))}
              className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            >
              {symbols.map((s) => (
                <option key={s} value={s}>{s.toUpperCase()}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1 block">Condición</label>
            <select
              value={form.condition}
              onChange={(e) => setForm((f) => ({ ...f, condition: e.target.value as 'above' | 'below' }))}
              className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="above">Mayor que</option>
              <option value="below">Menor que</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1 block">Umbral ($)</label>
            <input
              type="number"
              value={form.threshold}
              min={0}
              step="any"
              onChange={(e) => setForm((f) => ({ ...f, threshold: parseFloat(e.target.value) }))}
              className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              required
            />
          </div>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          {saving ? 'Guardando...' : 'Crear Alerta'}
        </button>
      </form>

      {/* Lista de alertas */}
      <div className="space-y-2">
        {loading && (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {!loading && alerts.length === 0 && (
          <p className="text-center text-gray-500 py-8 text-sm">No hay alertas configuradas</p>
        )}
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`flex items-center justify-between p-4 rounded-xl border transition-colors ${
              alert.triggered
                ? 'border-orange-700 bg-orange-900/20'
                : alert.active
                ? 'border-gray-700 bg-gray-800'
                : 'border-gray-700/50 bg-gray-800/50 opacity-60'
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`w-2 h-2 rounded-full ${
                  alert.triggered ? 'bg-orange-400' : alert.active ? 'bg-green-400' : 'bg-gray-500'
                }`}
              />
              <div>
                <p className="text-sm font-medium text-white">
                  <span className="text-gray-400">{ASSET_LABELS[alert.asset_type]}</span>{' '}
                  {alert.symbol.toUpperCase()}{' '}
                  <span className="text-gray-400">
                    {alert.condition === 'above' ? '>' : '<'}
                  </span>{' '}
                  ${alert.threshold.toLocaleString('es-AR')}
                </p>
                {alert.triggered && (
                  <p className="text-xs text-orange-400 mt-0.5">Alerta disparada</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleToggle(alert.id)}
                className="text-xs text-gray-400 hover:text-white px-2 py-1 rounded transition-colors"
              >
                {alert.active ? 'Pausar' : 'Activar'}
              </button>
              <button
                onClick={() => handleDelete(alert.id)}
                className="text-xs text-red-400 hover:text-red-300 px-2 py-1 rounded transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
