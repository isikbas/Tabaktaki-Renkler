import { useState, useEffect, useMemo, useRef } from "react";
import { Droplet, Plus, X, ChefHat, Calculator, Trash2, Bell, BellOff, Check, ChevronRight } from "lucide-react";

const INK = "#1E2A22";
const BG = "#F3F5EF";
const ACCENTS = { recipes: "#B23A2E", water: "#3E6B52", calc: "#35465C" };

const FOOD_DB = [
  { name: "Yumurta (haşlanmış)", kcal: 155, protein: 13, carb: 1.1, fat: 11 },
  { name: "Tavuk göğsü (ızgara)", kcal: 165, protein: 31, carb: 0, fat: 3.6 },
  { name: "Pirinç (pişmiş)", kcal: 130, protein: 2.7, carb: 28, fat: 0.3 },
  { name: "Yulaf ezmesi", kcal: 389, protein: 17, carb: 66, fat: 7 },
  { name: "Elma", kcal: 52, protein: 0.3, carb: 14, fat: 0.2 },
  { name: "Muz", kcal: 89, protein: 1.1, carb: 23, fat: 0.3 },
  { name: "Badem", kcal: 579, protein: 21, carb: 22, fat: 50 },
  { name: "Zeytinyağı", kcal: 884, protein: 0, carb: 0, fat: 100 },
  { name: "Tam buğday ekmeği", kcal: 247, protein: 13, carb: 41, fat: 3.4 },
  { name: "Süt (yarım yağlı)", kcal: 46, protein: 3.4, carb: 5, fat: 1.6 },
  { name: "Yoğurt (sade)", kcal: 61, protein: 3.5, carb: 4.7, fat: 3.3 },
  { name: "Beyaz peynir", kcal: 264, protein: 17, carb: 2, fat: 21 },
  { name: "Mercimek (pişmiş)", kcal: 116, protein: 9, carb: 20, fat: 0.4 },
  { name: "Nohut (pişmiş)", kcal: 164, protein: 8.9, carb: 27, fat: 2.6 },
  { name: "Ispanak (çiğ)", kcal: 23, protein: 2.9, carb: 3.6, fat: 0.4 },
  { name: "Domates", kcal: 18, protein: 0.9, carb: 3.9, fat: 0.2 },
  { name: "Avokado", kcal: 160, protein: 2, carb: 8.5, fat: 15 },
  { name: "Somon (pişmiş)", kcal: 208, protein: 20, carb: 0, fat: 13 },
  { name: "Ton balığı (suda)", kcal: 116, protein: 26, carb: 0, fat: 1 },
  { name: "Fıstık ezmesi", kcal: 588, protein: 25, carb: 20, fat: 50 },
  { name: "Bal", kcal: 304, protein: 0.3, carb: 82, fat: 0 },
  { name: "Makarna (pişmiş)", kcal: 158, protein: 5.8, carb: 31, fat: 0.9 },
  { name: "Patates (haşlanmış)", kcal: 87, protein: 1.9, carb: 20, fat: 0.1 },
  { name: "Brokoli (haşlanmış)", kcal: 35, protein: 2.4, carb: 7.2, fat: 0.4 },
  { name: "Ceviz", kcal: 654, protein: 15, carb: 14, fat: 65 },
  { name: "Kinoa (pişmiş)", kcal: 120, protein: 4.4, carb: 21, fat: 1.9 },
];

const todayStr = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 10);

function useTabColor(tab) {
  return ACCENTS[tab] || INK;
}

function Section({ title, accent, children }) {
  return (
    <div style={{ border: `2px solid ${INK}` }} className="bg-white">
      <div
        className="px-4 py-2 text-white font-black tracking-wider uppercase text-sm"
        style={{ backgroundColor: accent, fontFamily: "Arial Narrow, Arial, sans-serif" }}
      >
        {title}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function LabelRow({ label, value, bold, indent }) {
  return (
    <div
      className={`flex justify-between items-baseline py-1 ${bold ? "border-t-2" : "border-t"}`}
      style={{ borderColor: INK, paddingLeft: indent ? 16 : 0 }}
    >
      <span className={bold ? "font-black uppercase text-sm" : "text-sm"}>{label}</span>
      <span
        className={bold ? "font-black" : ""}
        style={{ fontFamily: "ui-monospace, 'Courier New', monospace" }}
      >
        {value}
      </span>
    </div>
  );
}

function RecipeCard({ recipe, onOpen }) {
  return (
    <button
      onClick={() => onOpen(recipe)}
      className="text-left bg-white hover:-translate-y-0.5 transition-transform"
      style={{ border: `2px solid ${INK}` }}
    >
      <div className="p-3">
        <div className="text-xs uppercase tracking-widest opacity-60 mb-1">Besin Değerleri Etiketi</div>
        <div className="font-black text-lg leading-tight mb-2">{recipe.title}</div>
        <div className="flex justify-between items-baseline border-t-4 pt-1" style={{ borderColor: INK }}>
          <span className="font-black uppercase text-xs">Kalori</span>
          <span className="font-black text-2xl" style={{ fontFamily: "ui-monospace, monospace" }}>
            {recipe.calories || 0}
          </span>
        </div>
        <LabelRow label="Protein" value={`${recipe.protein || 0} g`} indent />
        <LabelRow label="Karbonhidrat" value={`${recipe.carb || 0} g`} indent />
        <LabelRow label="Yağ" value={`${recipe.fat || 0} g`} indent />
        <div className="mt-2 flex items-center gap-1 text-xs font-bold" style={{ color: ACCENTS.recipes }}>
          Tarifi gör <ChevronRight size={14} />
        </div>
      </div>
    </button>
  );
}

function RecipeForm({ onSave, onClose }) {
  const [title, setTitle] = useState("");
  const [servings, setServings] = useState(1);
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carb, setCarb] = useState("");
  const [fat, setFat] = useState("");
  const [ingredients, setIngredients] = useState([""]);
  const [steps, setSteps] = useState("");

  const canSave = title.trim().length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(30,42,34,0.55)" }}>
      <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ border: `2px solid ${INK}` }}>
        <div className="flex justify-between items-center px-4 py-3" style={{ backgroundColor: ACCENTS.recipes }}>
          <span className="text-white font-black uppercase tracking-wide">Yeni Tarif</span>
          <button onClick={onClose}><X color="white" size={20} /></button>
        </div>
        <div className="p-4 space-y-3">
          <input
            placeholder="Tarif adı"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-2 text-sm"
            style={{ border: `1px solid ${INK}` }}
          />
          <div className="grid grid-cols-4 gap-2">
            {[["Kalori", calories, setCalories], ["Protein g", protein, setProtein], ["Karb g", carb, setCarb], ["Yağ g", fat, setFat]].map(
              ([ph, val, setter], i) => (
                <input
                  key={i}
                  placeholder={ph}
                  type="number"
                  value={val}
                  onChange={(e) => setter(e.target.value)}
                  className="p-2 text-sm w-full"
                  style={{ border: `1px solid ${INK}` }}
                />
              )
            )}
          </div>
          <div>
            <div className="text-xs font-bold uppercase mb-1">Malzemeler</div>
            {ingredients.map((ing, i) => (
              <div key={i} className="flex gap-2 mb-1">
                <input
                  value={ing}
                  onChange={(e) => {
                    const next = [...ingredients];
                    next[i] = e.target.value;
                    setIngredients(next);
                  }}
                  placeholder={`Malzeme ${i + 1}`}
                  className="flex-1 p-2 text-sm"
                  style={{ border: `1px solid ${INK}` }}
                />
                {ingredients.length > 1 && (
                  <button onClick={() => setIngredients(ingredients.filter((_, idx) => idx !== i))}>
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => setIngredients([...ingredients, ""])}
              className="text-xs font-bold flex items-center gap-1"
              style={{ color: ACCENTS.recipes }}
            >
              <Plus size={14} /> Malzeme ekle
            </button>
          </div>
          <div>
            <div className="text-xs font-bold uppercase mb-1">Hazırlanışı</div>
            <textarea
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              rows={4}
              placeholder="Adım adım anlat..."
              className="w-full p-2 text-sm"
              style={{ border: `1px solid ${INK}` }}
            />
          </div>
        </div>
        <div className="p-4 pt-0 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm font-bold">Vazgeç</button>
          <button
            disabled={!canSave}
            onClick={() =>
              onSave({
                id: uid(),
                title: title.trim(),
                servings,
                calories: Number(calories) || 0,
                protein: Number(protein) || 0,
                carb: Number(carb) || 0,
                fat: Number(fat) || 0,
                ingredients: ingredients.filter((i) => i.trim()),
                steps,
                createdAt: Date.now(),
              })
            }
            className="px-4 py-2 text-sm font-black text-white disabled:opacity-40"
            style={{ backgroundColor: ACCENTS.recipes }}
          >
            Kaydet
          </button>
        </div>
      </div>
    </div>
  );
}

function RecipeDetail({ recipe, onClose, onDelete }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(30,42,34,0.55)" }}>
      <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ border: `2px solid ${INK}` }}>
        <div className="flex justify-between items-center px-4 py-3" style={{ backgroundColor: ACCENTS.recipes }}>
          <span className="text-white font-black uppercase tracking-wide">{recipe.title}</span>
          <button onClick={onClose}><X color="white" size={20} /></button>
        </div>
        <div className="p-4">
          <div className="flex justify-between items-baseline border-b-4 pb-1" style={{ borderColor: INK }}>
            <span className="font-black uppercase text-xs">Kalori (porsiyon başı)</span>
            <span className="font-black text-2xl" style={{ fontFamily: "ui-monospace, monospace" }}>{recipe.calories}</span>
          </div>
          <LabelRow label="Protein" value={`${recipe.protein} g`} />
          <LabelRow label="Karbonhidrat" value={`${recipe.carb} g`} />
          <LabelRow label="Yağ" value={`${recipe.fat} g`} />
          {recipe.ingredients?.length > 0 && (
            <div className="mt-4">
              <div className="font-black uppercase text-xs mb-1">Malzemeler</div>
              <ul className="text-sm list-disc list-inside">
                {recipe.ingredients.map((i, idx) => <li key={idx}>{i}</li>)}
              </ul>
            </div>
          )}
          {recipe.steps && (
            <div className="mt-4">
              <div className="font-black uppercase text-xs mb-1">Hazırlanışı</div>
              <p className="text-sm whitespace-pre-line">{recipe.steps}</p>
            </div>
          )}
          <button
            onClick={() => onDelete(recipe.id)}
            className="mt-4 text-xs font-bold flex items-center gap-1 opacity-60 hover:opacity-100"
          >
            <Trash2 size={14} /> Tarifi sil
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("recipes");
  const [loaded, setLoaded] = useState(false);

  const [recipes, setRecipes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [openRecipe, setOpenRecipe] = useState(null);

  const [waterGoal, setWaterGoal] = useState(2000);
  const [waterEntries, setWaterEntries] = useState([]);
  const [reminderOn, setReminderOn] = useState(false);
  const [reminderMin, setReminderMin] = useState(60);
  const [banner, setBanner] = useState(false);
  const timerRef = useRef(null);

  const [nutritionEntries, setNutritionEntries] = useState([]);
  const [query, setQuery] = useState("");
  const [grams, setGrams] = useState(100);
  const [selectedFood, setSelectedFood] = useState(null);

  useEffect(() => {
    try {
      const r = localStorage.getItem("recipes-all");
      setRecipes(r ? JSON.parse(r) : []);
    } catch { setRecipes([]); }
    try {
      const w = localStorage.getItem("water-log");
      const parsed = w ? JSON.parse(w) : { goal: 2000, entries: [] };
      setWaterGoal(parsed.goal || 2000);
      setWaterEntries(parsed.entries || []);
    } catch { setWaterEntries([]); }
    try {
      const n = localStorage.getItem("nutrition-log");
      setNutritionEntries(n ? JSON.parse(n).entries || [] : []);
    } catch { setNutritionEntries([]); }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (reminderOn) {
      timerRef.current = setInterval(() => setBanner(true), reminderMin * 60 * 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => timerRef.current && clearInterval(timerRef.current);
  }, [reminderOn, reminderMin]);

  const saveRecipes = (next) => {
    setRecipes(next);
    try { localStorage.setItem("recipes-all", JSON.stringify(next)); } catch {}
  };
  const saveWater = (goal, entries) => {
    setWaterGoal(goal); setWaterEntries(entries);
    try { localStorage.setItem("water-log", JSON.stringify({ goal, entries })); } catch {}
  };
  const saveNutrition = (entries) => {
    setNutritionEntries(entries);
    try { localStorage.setItem("nutrition-log", JSON.stringify({ entries })); } catch {}
  };

  const todayWaterMl = useMemo(
    () => waterEntries.filter((e) => e.date === todayStr()).reduce((s, e) => s + e.ml, 0),
    [waterEntries]
  );
  const waterPct = Math.min(100, Math.round((todayWaterMl / waterGoal) * 100));

  const todayNutrition = useMemo(() => nutritionEntries.filter((e) => e.date === todayStr()), [nutritionEntries]);
  const totals = useMemo(
    () =>
      todayNutrition.reduce(
        (acc, e) => ({
          kcal: acc.kcal + e.kcal, protein: acc.protein + e.protein, carb: acc.carb + e.carb, fat: acc.fat + e.fat,
        }),
        { kcal: 0, protein: 0, carb: 0, fat: 0 }
      ),
    [todayNutrition]
  );

  const filteredFoods = query.trim()
    ? FOOD_DB.filter((f) => f.name.toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr")))
    : FOOD_DB;

  const addNutritionEntry = () => {
    if (!selectedFood) return;
    const ratio = grams / 100;
    const entry = {
      id: uid(), date: todayStr(), name: selectedFood.name, grams: Number(grams),
      kcal: Math.round(selectedFood.kcal * ratio), protein: +(selectedFood.protein * ratio).toFixed(1),
      carb: +(selectedFood.carb * ratio).toFixed(1), fat: +(selectedFood.fat * ratio).toFixed(1),
    };
    saveNutrition([entry, ...nutritionEntries]);
    setSelectedFood(null); setGrams(100); setQuery("");
  };

  const accent = useTabColor(tab);

  return (
    <div className="min-h-screen w-full" style={{ backgroundColor: BG, color: INK, fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <header className="mb-4" style={{ borderBottom: `4px solid ${INK}`, paddingBottom: 12 }}>
          <div className="text-xs uppercase tracking-[0.2em] opacity-60 mb-1">Diyetetik Öğrencisi · Yaz 2026</div>
          <h1
            className="font-black uppercase text-3xl leading-none"
            style={{ fontFamily: "'Arial Narrow', Arial, sans-serif", letterSpacing: "-0.01em" }}
          >
            Beslenme Defterim
          </h1>
        </header>

        <nav className="flex mb-5" style={{ borderBottom: `2px solid ${INK}` }}>
          {[
            { key: "recipes", label: "Tarifler", icon: ChefHat },
            { key: "water", label: "Su Takibi", icon: Droplet },
            { key: "calc", label: "Hesaplayıcı", icon: Calculator },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 font-bold text-sm uppercase tracking-wide"
              style={{
                backgroundColor: tab === key ? ACCENTS[key] : "transparent",
                color: tab === key ? "white" : INK,
                borderRight: key !== "calc" ? `2px solid ${INK}` : "none",
              }}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>

        {!loaded && <div className="text-center py-10 text-sm opacity-60">Yükleniyor...</div>}

        {loaded && tab === "recipes" && (
          <div>
            <div className="flex justify-between items-center mb-3">
              <p className="text-xs opacity-70 max-w-xs">Buradaki tarifler herkese açık — linki paylaştığın herkes görebilir.</p>
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-1 px-3 py-2 text-sm font-black text-white shrink-0"
                style={{ backgroundColor: ACCENTS.recipes }}
              >
                <Plus size={16} /> Tarif Ekle
              </button>
            </div>
            {recipes.length === 0 ? (
              <div className="text-center py-14 text-sm opacity-60" style={{ border: `2px dashed ${INK}` }}>
                Henüz tarif yok. İlk tarifini ekleyerek başla.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recipes.map((r) => <RecipeCard key={r.id} recipe={r} onOpen={setOpenRecipe} />)}
              </div>
            )}
          </div>
        )}

        {loaded && tab === "water" && (
          <div className="space-y-4">
            {banner && (
              <div className="flex justify-between items-center px-4 py-2 text-white font-bold text-sm" style={{ backgroundColor: ACCENTS.water }}>
                💧 Su içme vakti! <button onClick={() => setBanner(false)}><X size={16} color="white" /></button>
              </div>
            )}
            <Section title="Bugünkü Su Takibi" accent={ACCENTS.water}>
              <div className="flex items-end justify-between mb-2">
                <span className="font-black text-3xl" style={{ fontFamily: "ui-monospace, monospace" }}>{todayWaterMl}<span className="text-sm font-normal"> / {waterGoal} ml</span></span>
                <span className="font-black text-2xl" style={{ color: ACCENTS.water }}>{waterPct}%</span>
              </div>
              <div className="h-3 w-full mb-3" style={{ border: `1px solid ${INK}` }}>
                <div className="h-full" style={{ width: `${waterPct}%`, backgroundColor: ACCENTS.water }} />
              </div>
              <div className="flex gap-2 mb-3">
                {[200, 330, 500].map((ml) => (
                  <button
                    key={ml}
                    onClick={() => saveWater(waterGoal, [...waterEntries, { date: todayStr(), ml, t: Date.now() }])}
                    className="flex-1 py-2 text-sm font-bold text-white"
                    style={{ backgroundColor: ACCENTS.water }}
                  >
                    +{ml} ml
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="opacity-70">Günlük hedef:</span>
                <input
                  type="number" value={waterGoal}
                  onChange={(e) => saveWater(Number(e.target.value) || 0, waterEntries)}
                  className="w-24 p-1 text-sm" style={{ border: `1px solid ${INK}` }}
                /> ml
              </div>
            </Section>
            <Section title="Hatırlatıcı" accent={ACCENTS.water}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">Uygulama açıkken her</span>
                <input
                  type="number" value={reminderMin}
                  onChange={(e) => setReminderMin(Number(e.target.value) || 60)}
                  className="w-16 p-1 text-sm text-center" style={{ border: `1px solid ${INK}` }}
                />
                <span className="text-sm">dakikada bir hatırlat</span>
              </div>
              <button
                onClick={() => { setReminderOn(!reminderOn); setBanner(false); }}
                className="w-full py-2 text-sm font-black flex items-center justify-center gap-2"
                style={{ border: `2px solid ${INK}`, backgroundColor: reminderOn ? ACCENTS.water : "white", color: reminderOn ? "white" : INK }}
              >
                {reminderOn ? <><Bell size={16} /> Hatırlatıcı Açık</> : <><BellOff size={16} /> Hatırlatıcı Kapalı</>}
              </button>
              <p className="text-xs opacity-60 mt-2">Not: Bu hatırlatma yalnızca uygulama sekmesi açıkken çalışır, telefon bildirimi göndermez.</p>
            </Section>
          </div>
        )}

        {loaded && tab === "calc" && (
          <div className="space-y-4">
            <Section title="Günlük Toplam" accent={ACCENTS.calc}>
              <div className="flex justify-between items-baseline border-b-4 pb-1" style={{ borderColor: INK }}>
                <span className="font-black uppercase text-xs">Kalori</span>
                <span className="font-black text-2xl" style={{ fontFamily: "ui-monospace, monospace" }}>{Math.round(totals.kcal)}</span>
              </div>
              <LabelRow label="Protein" value={`${totals.protein.toFixed(1)} g`} />
              <LabelRow label="Karbonhidrat" value={`${totals.carb.toFixed(1)} g`} />
              <LabelRow label="Yağ" value={`${totals.fat.toFixed(1)} g`} />
            </Section>

            <Section title="Besin Ekle" accent={ACCENTS.calc}>
              <input
                placeholder="Besin ara (örn. yumurta)"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSelectedFood(null); }}
                className="w-full p-2 text-sm mb-2" style={{ border: `1px solid ${INK}` }}
              />
              {!selectedFood && query && (
                <div className="max-h-40 overflow-y-auto mb-2" style={{ border: `1px solid ${INK}` }}>
                  {filteredFoods.length === 0 && <div className="p-2 text-sm opacity-60">Bulunamadı.</div>}
                  {filteredFoods.map((f) => (
                    <button
                      key={f.name}
                      onClick={() => { setSelectedFood(f); setQuery(f.name); }}
                      className="w-full text-left p-2 text-sm hover:bg-gray-50 border-b last:border-b-0"
                      style={{ borderColor: "#ddd" }}
                    >
                      {f.name} <span className="opacity-50 text-xs">— {f.kcal} kcal/100g</span>
                    </button>
                  ))}
                </div>
              )}
              {selectedFood && (
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-bold flex-1">{selectedFood.name}</span>
                  <input
                    type="number" value={grams}
                    onChange={(e) => setGrams(Number(e.target.value) || 0)}
                    className="w-20 p-2 text-sm" style={{ border: `1px solid ${INK}` }}
                  />
                  <span className="text-sm">g</span>
                </div>
              )}
              <button
                disabled={!selectedFood}
                onClick={addNutritionEntry}
                className="w-full py-2 text-sm font-black text-white disabled:opacity-40 flex items-center justify-center gap-1"
                style={{ backgroundColor: ACCENTS.calc }}
              >
                <Check size={16} /> Bugüne Ekle
              </button>
            </Section>

            <Section title="Bugün Yediklerin" accent={ACCENTS.calc}>
              {todayNutrition.length === 0 ? (
                <p className="text-sm opacity-60">Henüz bir şey eklemedin.</p>
              ) : (
                <div className="space-y-1">
                  {todayNutrition.map((e) => (
                    <div key={e.id} className="flex justify-between items-center text-sm border-b py-1" style={{ borderColor: "#ddd" }}>
                      <span>{e.name} <span className="opacity-50 text-xs">({e.grams}g)</span></span>
                      <div className="flex items-center gap-2">
                        <span style={{ fontFamily: "ui-monospace, monospace" }}>{e.kcal} kcal</span>
                        <button onClick={() => saveNutrition(nutritionEntries.filter((x) => x.id !== e.id))}>
                          <Trash2 size={14} className="opacity-50" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          </div>
        )}
      </div>

      {showForm && (
        <RecipeForm
          onClose={() => setShowForm(false)}
          onSave={(r) => { saveRecipes([r, ...recipes]); setShowForm(false); }}
        />
      )}
      {openRecipe && (
        <RecipeDetail
          recipe={openRecipe}
          onClose={() => setOpenRecipe(null)}
          onDelete={(id) => { saveRecipes(recipes.filter((r) => r.id !== id)); setOpenRecipe(null); }}
        />
      )}
    </div>
  );
}
