export function getByTestId<T extends Element = HTMLElement>(container: ParentNode, testId: string): T {
  const element = queryByTestId<T>(container, testId);

  if (!element) {
    throw new Error(`Expected element with data-testid="${testId}"`);
  }

  return element;
}

export function queryByTestId<T extends Element = HTMLElement>(
  container: ParentNode,
  testId: string
): T | null {
  return container.querySelector<T>(testIdSelector(testId));
}

export function queryAllByTestId<T extends Element = HTMLElement>(
  container: ParentNode,
  testId: string
): T[] {
  return Array.from(container.querySelectorAll<T>(testIdSelector(testId)));
}

export function textOf(element: Element | DocumentFragment | null | undefined): string {
  return element?.textContent ?? '';
}

function testIdSelector(testId: string): string {
  return `[data-testid="${testId}"]`;
}
