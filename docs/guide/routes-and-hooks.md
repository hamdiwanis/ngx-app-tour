# Routes and hooks

Tours that span pages, load data, or adapt to what the user has.

```ts
{
  anchorId: 'invoice-row',
  route: '/billing',                         // navigated to first
  beforeShow: async ({ step }) => {
    await this.invoices.load();              // wait for data
    if (!this.invoices.any()) return false;  // false skips this step
    step.title = `You have ${this.invoices.count()} invoices`;
  },
  onShow: () => this.menu.open(),
  onHide: () => this.menu.close(),
}
```

`route` takes a URL or router commands. Target lookup waits for the navigation and for the element to render.

## Branching

Steps can jump with `nextStep` and `prevStep`, given a step `id` or an index:

```ts
{ id: 'plan', anchorId: 'plan', nextStep: () => (this.isPro() ? 'pro-tips' : 'upgrade') },
```
