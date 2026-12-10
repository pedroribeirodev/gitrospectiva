import { describe, expect, it } from "vitest";
import { canonicalRedirect } from "./routes";

describe("canonicalRedirect", () => {
  it("não redireciona o endereço canônico", () => {
    expect(canonicalRedirect("2026", "torvalds")).toBeNull();
  });

  it("leva o username com maiúsculas para a forma em minúsculas", () => {
    expect(canonicalRedirect("2026", "Torvalds")).toBe("/2026/torvalds");
  });

  it("tira o @ do username, mesmo codificado na URL", () => {
    expect(canonicalRedirect("2026", "%40torvalds")).toBe("/2026/torvalds");
    expect(canonicalRedirect("2026", "@torvalds")).toBe("/2026/torvalds");
  });

  it("leva um ano não suportado para o ano do lançamento", () => {
    expect(canonicalRedirect("2025", "torvalds")).toBe("/2026/torvalds");
    expect(canonicalRedirect("2031", "Torvalds")).toBe("/2026/torvalds");
  });

  it("leva para a página inicial quando não sobra username", () => {
    expect(canonicalRedirect("2026", "%40")).toBe("/");
  });

  it("deixa passar o que não parece um ano, para virar página inexistente", () => {
    expect(canonicalRedirect("sobre", "Torvalds")).toBeNull();
    expect(canonicalRedirect("20266", "torvalds")).toBeNull();
  });

  it("deixa passar o username em minúsculas que não é um login válido: a página mostra o erro", () => {
    expect(canonicalRedirect("2026", "nome.com.ponto")).toBeNull();
  });
});
