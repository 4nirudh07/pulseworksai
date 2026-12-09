import sum from "../demo/sum.js";
import {expect,test} from '@jest/globals';

test('adds 1+2 to equal 3', () => {
    expect(sum(1, 2)).toBe(3);
});

test('adds 2+4 to equal 6', () => {
    expect(sum(2, 4)).toBe(6);
});

test('adds 4+8 to equal 12', () => {
    expect(sum(4, 8)).toBe(12);
});

test('adds 7+5 to equal 12', () => {
    expect(sum(7, 5)).toBe(12);
});

test('adds 1+0 to equal 1', () => {
    expect(sum(1, 0)).toBe(1);
});

test('adds 3+6 to equal 9', () => {
    expect(sum(3, 6)).toBe(9);
});