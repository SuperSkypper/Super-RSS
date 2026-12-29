/* eslint obsidianmd/no-nodejs-modules: "off" -- Node's test runner exercises this pure module. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { isLiveStreamTitle, parseLiveKeywords } from './liveDetection.ts';

const KEYWORDS = 'live, ao vivo, stream, 🔴, streaming, livestream, transmissão';

void test('keyword parsing trims and lowercases entries', () => {
    assert.deepEqual(parseLiveKeywords(' Live, AO VIVO ,, 🔴 '), ['live', 'ao vivo', '🔴']);
    assert.deepEqual(parseLiveKeywords(undefined), []);
});

void test('keywords no longer match inside other words', () => {
    assert.equal(isLiveStreamTitle("I just TESTED Advanced Shader Delivery on AMD cards and it's INSANE!!", KEYWORDS), false);
    assert.equal(isLiveStreamTitle('A COMPETIÇÃO CONTINUA: STREAMER vs CHAT! - Forza Horizon 6 #03', KEYWORDS), false);
    assert.equal(isLiveStreamTitle('Marvel Rivals Streamer Plays His First Fighting Game Ever', KEYWORDS), false);
    assert.equal(isLiveStreamTitle('STILL ALIVE, Wit Piece, more anime yappers & One Piece 1186', KEYWORDS), false);
});

void test('non-broadcast phrases do not count as live streams', () => {
    assert.equal(isLiveStreamTitle('Xbox Live Ficou FORA DO AR e Mostra o Perigo do 100% Digital!!!!', KEYWORDS), false);
    assert.equal(isLiveStreamTitle('Xbox Live foi a baixo e revelou um futuro sombrio para os gamers', KEYWORDS), false);
    assert.equal(isLiveStreamTitle("PlayStation's Live Service And Toxic Positivity Spiral - Luke Reacts", KEYWORDS), false);
    assert.equal(isLiveStreamTitle('News, Netflix Live Action yappers & One Piece 1196', KEYWORDS), false);
});

void test('real live stream titles are still detected', () => {
    assert.equal(isLiveStreamTitle('🔴 LIVE❗️ GTA 6 is running on PC, Witcher 4 Updates, and Reactions', KEYWORDS), true);
    assert.equal(isLiveStreamTitle('SUPER ZSNES: Ele voltou! | Live do Cogu #56', KEYWORDS), true);
    assert.equal(isLiveStreamTitle('Matteo311 Live Stream', KEYWORDS), true);
    assert.equal(isLiveStreamTitle('The Hero of DOOT - Zelda Ocarina of Time REMAKE LIVESTREAM', KEYWORDS), true);
    assert.equal(isLiveStreamTitle('SPYRO ALL DAY - Game Awards 2026 PRE-STREAM HYPE', KEYWORDS), true);
    assert.equal(isLiveStreamTitle('Xbox Live Ficou FORA DO AR — LIVE 🔴', KEYWORDS), true);
});

void test('symbol keywords match anywhere and empty titles never match', () => {
    assert.equal(isLiveStreamTitle('🔴Especial de fim de ano', '🔴'), true);
    assert.equal(isLiveStreamTitle('', KEYWORDS), false);
    assert.equal(isLiveStreamTitle('   ', KEYWORDS), false);
    assert.equal(isLiveStreamTitle('Regular video', ''), false);
});

void test('strong keywords match whole words only', () => {
    assert.equal(isLiveStreamTitle('Transmissão especial de aniversário', 'transmissão'), true);
    assert.equal(isLiveStreamTitle('Cloud streaming handheld review', 'streaming'), true);
    assert.equal(isLiveStreamTitle('Livestream replay', 'livestream'), true);
    assert.equal(isLiveStreamTitle('Transmissões futuras', 'transmissão'), false);
});
