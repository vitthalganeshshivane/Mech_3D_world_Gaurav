import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [catName, setCatName] = useState('');
  const [subForm, setSubForm] = useState({ name: '', category: '' });
  const [error, setError] = useState('');

  const load = () => {
    Promise.all([
      api.get('/categories?includeAll=true'),
      api.get('/subcategories?includeAll=true'),
    ]).then(([cRes, sRes]) => {
      setCategories(cRes.data.data.categories || []);
      setSubcategories(sRes.data.data.subcategories || []);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const createCategory = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/categories', { name: catName });
      setCatName('');
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const createSubcategory = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/subcategories', subForm);
      setSubForm({ name: '', category: '' });
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const deleteCat = async (id) => {
    setError('');
    try {
      await api.delete(`/categories/${id}`);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const deleteSub = async (id) => {
    setError('');
    try {
      await api.delete(`/subcategories/${id}`);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Categories & Subcategories</h1>
      {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-800 text-xs">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-slate-900">Categories</h2>
          <form onSubmit={createCategory} className="flex gap-2">
            <input required value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Category name" className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold inline-flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button>
          </form>
          <div className="divide-y divide-slate-100">
            {categories.map((c) => (
              <div key={c._id} className="py-2.5 flex items-center justify-between text-sm">
                <span>{c.name} <span className="text-xs text-slate-400 font-mono">({c.slug})</span></span>
                <button type="button" onClick={() => deleteCat(c._id)} className="text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-slate-900">Subcategories</h2>
          <form onSubmit={createSubcategory} className="space-y-2">
            <select required value={subForm.category} onChange={(e) => setSubForm({ ...subForm, category: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">Select parent category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <div className="flex gap-2">
              <input required value={subForm.name} onChange={(e) => setSubForm({ ...subForm, name: e.target.value })} placeholder="Subcategory name" className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold inline-flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button>
            </div>
          </form>
          <div className="divide-y divide-slate-100">
            {subcategories.map((s) => (
              <div key={s._id} className="py-2.5 flex items-center justify-between text-sm">
                <span>{s.name} <span className="text-xs text-slate-400">in {s.category?.name}</span></span>
                <button type="button" onClick={() => deleteSub(s._id)} className="text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminMaterialsPage() {
  const [materials, setMaterials] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', technicalDetails: '' });
  const [error, setError] = useState('');

  const load = () => api.get('/materials?includeAll=true').then((r) => setMaterials(r.data.data.materials || []));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/materials', form);
      setForm({ name: '', description: '', technicalDetails: '' });
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const remove = async (id) => {
    try { await api.delete(`/materials/${id}`); load(); } catch (err) { setError(getApiErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Materials</h1>
      {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-800 text-xs">{error}</div>}
      <form onSubmit={create} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input required placeholder="Material name (e.g., PLA+)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">Add Material</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {materials.map((m) => (
          <div key={m._id} className="p-4 flex items-center justify-between text-sm">
            <div><div className="font-semibold">{m.name}</div><div className="text-xs text-slate-500">{m.description}</div></div>
            <button type="button" onClick={() => remove(m._id)} className="text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminColoursPage() {
  const [colours, setColours] = useState([]);
  const [form, setForm] = useState({ name: '', hexCode: '' });
  const [error, setError] = useState('');

  const load = () => api.get('/colours?includeAll=true').then((r) => setColours(r.data.data.colours || []));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/colours', form);
      setForm({ name: '', hexCode: '' });
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const remove = async (id) => {
    try { await api.delete(`/colours/${id}`); load(); } catch (err) { setError(getApiErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-900">Colours</h1>
      {error && <div className="p-3 rounded-lg bg-rose-50 text-rose-800 text-xs">{error}</div>}
      <form onSubmit={create} className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input required placeholder="Colour name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input placeholder="Hex code (optional, e.g. #111827)" value={form.hexCode} onChange={(e) => setForm({ ...form, hexCode: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">Add Colour</button>
      </form>
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {colours.map((c) => (
          <div key={c._id} className="p-4 flex items-center justify-between text-sm">
            <div className="flex items-center gap-3">
              {c.hexCode && <span className="w-5 h-5 rounded-full border border-slate-300" style={{ backgroundColor: c.hexCode }} />}
              <span className="font-semibold">{c.name}</span>
            </div>
            <button type="button" onClick={() => remove(c._id)} className="text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
