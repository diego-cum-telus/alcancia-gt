import { parsePrice, cents, balance } from './logic';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';
import seed from './seed.json';
import Svg, { Rect, Path, Circle, G, Line } from 'react-native-svg';

const money = (n) => 'Q' + n.toLocaleString('en-US', { maximumFractionDigits: 2 });
function Icon({ name, size = 20, color = ink }) {
  return <Feather name={name} size={size} color={color} />;
}
function Button({ label, onPress, children, style, disabled = false, id }) {
  return (
    <Pressable
      testID={id}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.button, style, { opacity: disabled ? 0.42 : pressed ? 0.65 : 1 }]}
    >
      {children}
    </Pressable>
  );
}
function Field({ label, value, set, placeholder, number, maxLength = 55 }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.title}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={set}
        accessibilityLabel={label}
        maxLength={maxLength}
        placeholder={placeholder}
        placeholderTextColor="#73777d"
        keyboardType={number ? 'decimal-pad' : 'default'}
        style={s.input}
      />
    </View>
  );
}
export default function App() {
  const [data, set] = useState(null);
  const [warning, warn] = useState('');
  const [loaded, markLoaded] = useState(false);
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (!live) return;
        set(raw ? JSON.parse(raw) : initial);
        markLoaded(true);
      })
      .catch(() => {
        if (live) {
          set(initial);
          warn('No pudimos leer tus datos. Los cambios serán temporales.');
        }
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (loaded && data)
      AsyncStorage.setItem(key, JSON.stringify(data)).catch(() =>
        warn('No se guardaron los cambios en este dispositivo.'),
      );
  }, [data, loaded]);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" />
        <KeyboardAvoidingView style={s.frame} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {!!warning && <Text style={s.note}>{warning}</Text>}
          {data && <Home data={data} set={set} />}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function usePage() {
  const [page, go] = useState('home');
  useEffect(() => {
    if (page === 'home' || Platform.OS !== 'android') return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      go('home');
      return true;
    });
    return () => listener.remove();
  }, [page]);
  return [page, go];
}

const paper = '#f3f4f9',
  ink = '#18274b',
  muted = '#5d687d',
  plum = '#533ab0';
const key = '@alcancia-gt/ledger-v1';
const initial = {
  selected: 'example0',
  goals: seed.map((x, i) => ({
    ...x,
    id: 'example' + i,
    history: [
      { amount: Math.floor(x.price * [0.48, 0.24, 0.72, 0.38][i % 4]), date: 'Ahorro de ejemplo' },
    ],
  })),
};
function Sunrise({ ratio }) {
  // The balloon flies higher as the selected goal fills.
  return (
    <Svg width="100%" height="100%" viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice">
      <Rect width={360} height={220} fill="#e3ddff" />
      <Circle cx={278} cy={137} r={73} fill="#f7decb" />
      <Circle cx={278} cy={137} r={56} fill="#ffba86" />
      <Path
        d="M185 82h42a11 11 0 0 0-15-9a9 9 0 0 0-17 2a8 8 0 0 0-10 7M310 44h42a9 9 0 0 0-10-8a11 11 0 0 0-20-1a10 10 0 0 0-12 9"
        fill="#f6f4ff"
      />
      <Path d="M0 185L53 163L79 164L141 119L162 123L240 180L360 125V220H0Z" fill="#b2a2f0" />
      <Path d="M0 191L88 178L177 135L221 92L238 92L278 145L360 172V220H0Z" fill="#8979dd" />
      <Path d="M238 92L236 126L194 178L278 159Z" fill="#a598ed" />
      <Path d="M0 156L108 184L174 171L260 167L326 143L360 145V220H0Z" fill="#7160c7" />
      <Path d="M0 177L66 173L134 188L231 182L360 146V220H0Z" fill="#4d4296" />
      <Path d="M0 191L74 194L156 191L237 193L328 188L360 190V220H0Z" fill="#334287" />
      <Path
        d="M147 206h28m-47 -6h64m-86 10h12m52-13h44"
        stroke="#acb4ef"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <G transform={'translate(281 ' + (116 - ratio * 83) + ')'}>
        <Line x1="-7" x2="-4" y1="14" y2="25" stroke={ink} strokeWidth="1.5" />
        <Line x1="7" x2="4" y1="14" y2="25" stroke={ink} strokeWidth="1.5" />
        <Rect x="-5" y="23" width="10" height="7" rx="2" fill={ink} />
        <Path d="M-6 17C-32 -4 -17 -22 0 -22C17 -22 32 -4 6 17Z" fill="#ee604f" />
        <Path d="M-3 17C-16 -5 -9 -22 0 -22C9 -22 16 -5 3 17Z" fill="#fff1cc" />
        <Path d="M0 -22V17" stroke="#ee604f" strokeWidth="4" />
      </G>
    </Svg>
  );
}

function Home({ data, set }) {
  const [page, go] = usePage();
  const [name, setName] = useState('');
  const [raw, change] = useState('');
  const [target, setTarget] = useState('');
  const { goals, selected } = data;
  const goal = goals.find((x) => x.id === selected) || goals[0];
  const saved = goal ? balance(goal) : 0;
  const remaining = goal ? (cents(goal.price) - cents(saved)) / 100 : 0;
  const ratio = goal ? saved / goal.price : 0;
  const amount = parsePrice(raw);
  const ok = amount > 0 && amount <= remaining;

  function contribute() {
    if (!ok) return;
    const entry = {
      amount,
      date: new Date().toLocaleDateString('es-GT', { day: 'numeric', month: 'long', year: 'numeric' }),
    };
    const next = { ...goal, history: [entry, ...goal.history] };
    set({ ...data, goals: goals.map((x) => (x.id === goal.id ? next : x)) });
    change('');
    go('history');
  }
  function addGoal() {
    const goal = { name: name.trim(), price: parsePrice(target), history: [], id: String(Date.now()) };
    if (!goal.name || !goal.price) return;
    set({ goals: [goal, ...goals], selected: goal.id });
    setName('');
    setTarget('');
    go('home');
  }

  const back = (
    <Button label="Volver" style={{ alignSelf: 'flex-start' }} onPress={() => go('home')}>
      <Icon name="arrow-left" color={plum} />
      <Text style={{ color: plum, fontWeight: '700', fontSize: 16 }}>Mis metas</Text>
    </Button>
  );
  if (page === 'new')
    return (
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.form}>
        {back}
        <Text style={s.heading}>Nueva meta</Text>
        <Field
          label="¿Para qué querés ahorrar?"
          value={name}
          set={setName}
          placeholder="Un viaje a Atitlán"
          maxLength={35}
        />
        <Field
          number
          label="¿Cuántos quetzales necesitás?"
          placeholder="1200"
          value={target}
          set={setTarget}
        />
        <Button
          label="Crear meta"
          style={s.action}
          disabled={!name.trim() || !parsePrice(target)}
          onPress={addGoal}
        >
          <Text style={s.white}>Crear meta</Text>
        </Button>
        <Text style={s.note}>Solo este dispositivo guarda el registro. No se mueve dinero.</Text>
      </ScrollView>
    );

  if (page === 'save') {
    const quick = [...new Set([25, 50, 100].map((v) => Math.min(v, remaining)))];
    return (
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.form}>
        {back}
        <Text style={s.heading}>Registrar ahorro</Text>
        <View style={{ gap: 5 }}>
          <Text style={s.title}>{goal.name}</Text>
          <Text style={s.note}>Te faltan {money(remaining)} para alcanzar tu meta.</Text>
        </View>
        <Field number label="Aporte en quetzales" value={raw} set={change} placeholder="0.00" />
        <View style={s.row}>
          {quick.map((n, i) => (
            <Button
              key={n}
              id={'quick-' + i}
              style={[s.preset, amount === n && { backgroundColor: '#dccfff' }]}
              label={money(n)}
              onPress={() => change(String(n))}
            >
              <Text style={[s.title, { color: plum }]}>{money(n)}</Text>
            </Button>
          ))}
        </View>
        <Text style={s.note}>
          {!raw
            ? 'Este registro no transfiere dinero.'
            : ok
              ? 'Nuevo saldo ' + money((cents(saved) + cents(amount)) / 100)
              : 'Ingresá un monto entre Q0.01 y ' + money(remaining) + '.'}
        </Text>
        <Button
          label="Confirmar aporte"
          id="confirm"
          style={s.action}
          disabled={!ok}
          onPress={contribute}
        >
          <Text style={s.white}>Confirmar aporte</Text>
        </Button>
      </ScrollView>
    );
  }
  if (page === 'history')
    return (
      <ScrollView contentContainerStyle={s.form}>
        {back}
        <Text style={s.heading}>{goal.name}</Text>
        <View style={s.sheet}>
          <Text style={s.note}>{remaining === 0 ? '¡Meta alcanzada!' : 'Total ahorrado'}</Text>
          <Text style={s.big}>{money(saved)}</Text>
          <View style={s.track}>
            <View style={[s.bar, { width: ratio * 100 + '%' }]} />
          </View>
          <Text style={s.note}>Meta de {money(goal.price)}</Text>
        </View>
        <Text style={s.title}>Historial de aportes</Text>
        {!goal.history.length && <Text style={s.note}>Aún no registraste aportes.</Text>}
        {goal.history.map((h, i) => (
          <View key={i} style={s.row}>
            <View style={s.dot}>
              <Icon name="check" color="#11664c" />
            </View>
            <Text style={[s.note, { flex: 1 }]}>{h.date}</Text>
            <Text style={s.title}>+{money(h.amount)}</Text>
          </View>
        ))}
        <Button label="Listo" id="done" style={s.action} onPress={() => go('home')}>
          <Text style={s.white}>Listo</Text>
        </Button>
      </ScrollView>
    );
  return (
    <ScrollView contentContainerStyle={{ padding: 19, paddingBottom: 60, gap: 18 }}>
      <View style={s.row}>
        <Text style={[s.heading, { flex: 1 }]}>Alcancía</Text>
        <Button label="Nueva meta" style={s.new} onPress={() => go('new')}>
          <Icon name="plus" color={plum} size={17} />
          <Text style={[s.title, { color: plum, fontSize: 15 }]}>Nueva meta</Text>
        </Button>
      </View>
      {goal && (
        <>
          <View style={{ borderRadius: 27, overflow: 'hidden', backgroundColor: '#fff' }}>
            <View style={{ aspectRatio: 360 / 220, width: '100%' }}>
              <Sunrise ratio={ratio} />
              <View style={{ position: 'absolute', top: 20, left: 20, width: '67%', gap: 4 }}>
                <Text style={s.title} numberOfLines={1}>
                  {goal.name}
                </Text>
                <Text numberOfLines={1} adjustsFontSizeToFit style={s.big}>
                  {money(saved)}
                </Text>
                <Text style={[s.note, { color: ink }]}>de {money(goal.price)}</Text>
              </View>
            </View>
            <View style={{ padding: 18, gap: 13 }}>
              <View style={s.row}>
                <Text style={[s.note, { flex: 1 }]}>
                  {remaining ? 'Te faltan ' + money(remaining) : '¡Meta alcanzada!'}
                </Text>
                <Text style={[s.title, { color: plum }]}>{Math.floor(ratio * 100)}%</Text>
              </View>
              <View style={s.track}>
                <View style={[s.bar, { width: ratio * 100 + '%' }]} />
              </View>
              <View style={s.row}>
                <Button
                  id="deposit"
                  label="Registrar ahorro"
                  style={[s.action, { flex: 1 }]}
                  disabled={!remaining}
                  onPress={() => {
                    change('');
                    go('save');
                  }}
                >
                  <Icon name={remaining ? 'plus' : 'check'} color="white" />
                  <Text style={s.white}>{remaining ? 'Registrar ahorro' : 'Completada'}</Text>
                </Button>
                <Button label="Historial" id="history" style={s.history} onPress={() => go('history')}>
                  <Icon name="clock" color={plum} />
                </Button>
              </View>
            </View>
          </View>
          <Text style={{ fontSize: 21, fontWeight: '800', letterSpacing: -0.5, color: ink }}>
            Mis metas
          </Text>
          {goals.map((x, i) => (
            <Button
              key={x.id}
              id={'goal-' + i}
              label={x.name}
              onPress={() => set({ ...data, selected: x.id })}
              style={{ justifyContent: 'flex-start', gap: 12 }}
            >
              <View style={[s.dot, { backgroundColor: x.id === goal.id ? plum : '#e3e5f1' }]}>
                <Icon
                  name={x.id === goal.id ? 'check' : 'target'}
                  color={x.id === goal.id ? 'white' : plum}
                />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={s.title}>{x.name}</Text>
                <View style={[s.track, { height: 5 }]}>
                  <View style={[s.bar, { width: (balance(x) / x.price) * 100 + '%' }]} />
                </View>
              </View>
              <Text style={s.title}>{money(balance(x))}</Text>
            </Button>
          ))}
        </>
      )}
      <Text style={s.note}>Registro local. Las metas iniciales son ejemplos. No se mueve dinero.</Text>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: paper },
  frame: { flex: 1, width: '100%', maxWidth: 580, alignSelf: 'center' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minWidth: 44,
    minHeight: 44,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { color: ink, fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  note: { fontSize: 14, color: muted, lineHeight: 20 },
  form: { padding: 22, gap: 20, paddingBottom: 70 },
  input: {
    fontSize: 17,
    color: ink,
    backgroundColor: '#fff',
    padding: 15,
    borderColor: muted,
    borderWidth: 1,
    borderRadius: 13,
  },

  big: { fontWeight: '800', fontSize: 39, letterSpacing: -1.8, color: ink },
  heading: { fontWeight: '800', fontSize: 30, letterSpacing: -1.3, color: ink },
  new: { paddingHorizontal: 12, borderRadius: 26, backgroundColor: '#e7e2fa', gap: 4 },
  dot: {
    width: 43,
    height: 43,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d5f2e4',
  },
  track: { height: 9, borderRadius: 30, backgroundColor: '#dfdfec', overflow: 'hidden' },
  bar: { height: '100%', backgroundColor: plum, borderRadius: 30 },
  action: { backgroundColor: plum, borderRadius: 18, minHeight: 54, gap: 6 },
  white: { fontSize: 16, fontWeight: '700', color: '#fff' },
  history: { width: 54, height: 54, borderRadius: 18, backgroundColor: '#edeaf8' },
  preset: { flex: 1, backgroundColor: '#fff', borderRadius: 20 },
  sheet: { borderRadius: 25, padding: 19, backgroundColor: '#fff', gap: 10 },
});
