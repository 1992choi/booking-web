// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OgCard } from './card';

/** satori가 그리는 것과 같은 트리를 React로 렌더해 제목 가공 규칙만 검증한다. */
function renderTitle(title: string): HTMLElement {
  cleanup(); // 한 테스트에서 여러 제목을 연달아 렌더하므로 직전 트리를 걷어낸다
  render(<OgCard eyebrow="펜션" title={title} footer="예약 가능 항목 2개" />);
  return screen.getByText(/./, { selector: 'span[style*="font-weight: 700"][style*="line-height"]' });
}

describe('OgCard', () => {
  it('짧은 제목은 그대로, 가장 큰 글자 크기로 그린다', () => {
    const title = renderTitle('바다펜션');

    expect(title).toHaveTextContent('바다펜션');
    expect(title.style.fontSize).toBe('84px');
  });

  it('제목이 길어지면 글자 크기를 줄인다', () => {
    expect(renderTitle('가'.repeat(20)).style.fontSize).toBe('64px');
    expect(renderTitle('가'.repeat(40)).style.fontSize).toBe('52px');
  });

  it('60자를 넘는 제목은 말줄임표로 자른다', () => {
    const title = renderTitle('가'.repeat(80));

    expect(title.textContent).toBe(`${'가'.repeat(59)}…`);
  });
});
