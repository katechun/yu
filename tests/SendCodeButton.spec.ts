import { mount } from '@vue/test-utils';
import { describe, it, expect, vi } from 'vitest';
import SendCodeButton from '@/components/SendCodeButton.vue';

function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

describe('SendCodeButton', () => {
  it('emits send and starts countdown', async () => {
    vi.useFakeTimers();
    const wrapper = mount(SendCodeButton, { props: { seconds: 3 } });
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('send')).toBeTruthy();

    // Simulate parent calling onSent to start countdown
    (wrapper.vm as any).onSent();
    expect((wrapper.vm as any).countdown).toBe(3);

    vi.advanceTimersByTime(1000);
    expect((wrapper.vm as any).countdown).toBe(2);

    vi.advanceTimersByTime(2000);
    expect((wrapper.vm as any).countdown).toBe(0);

    vi.useRealTimers();
    wrapper.unmount();
  });
});
