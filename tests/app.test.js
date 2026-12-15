import test from "node:test";
import assert from "node:assert/strict";
import { weatherDescription, clampDays, formatDate, validateForecast } from "../app.js";

test("codici meteo noti e sconosciuti",()=>{
  assert.deepEqual(weatherDescription(0),["Sereno","☀️"]);
  assert.deepEqual(weatherDescription(95),["Temporale","⛈️"]);
  assert.equal(weatherDescription(999)[0],"Condizioni non disponibili");
});
test("limite previsioni da 1 a 5 giorni",()=>{
  assert.equal(clampDays(0),1); assert.equal(clampDays(5),5);
  assert.equal(clampDays(99),5); assert.equal(clampDays("x"),3);
});
test("formattazione date non valide",()=>{
  assert.match(formatDate("2026-12-15"),/15/);
  assert.equal(formatDate("not-a-date"),"Data non disponibile");
});
test("validazione risposta API",()=>{
  const data={current:{},daily:{time:["2026-12-15"],weather_code:[0],temperature_2m_max:[10],temperature_2m_min:[2],relative_humidity_2m_mean:[60],precipitation_probability_max:[20]}};
  assert.equal(validateForecast(data),data);
  assert.throws(()=>validateForecast(null),/incompleta/);
  assert.throws(()=>validateForecast({current:{},daily:{}}),/Dato non disponibile/);
});
