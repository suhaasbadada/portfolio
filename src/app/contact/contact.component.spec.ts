import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ContactComponent } from './contact.component';
import { SocialLinksComponent } from '../social-links.component';
describe('Contact form (stubbed delivery)', () => {
  let fixture: ComponentFixture<ContactComponent>, c: ContactComponent, send: jasmine.Spy;
  const draft = { name: 'Test Visitor', email: 'test@example.test', message: 'Test draft' };
  beforeEach(async () => {
    send = spyOn(window, 'fetch');
    await TestBed.configureTestingModule({
      declarations: [ContactComponent],
      imports: [ReactiveFormsModule, SocialLinksComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ContactComponent);
    c = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('identifies an invalid email without flagging a valid name or sending', async () => {
    c.form.setValue({ ...draft, email: 'incomplete' });
    fixture.detectChanges();
    await c.submit();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#email-error')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('#name-error')).toBeNull();
    expect(send).not.toHaveBeenCalled();
  });
  it('reports a rejected request and preserves the draft for retry', async () => {
    c.form.setValue(draft);
    send.and.resolveTo({ ok: false });
    await c.submit();
    expect(c.state).toBe('error');
    expect(c.form.getRawValue()).toEqual(draft);
  });
  it('prevents duplicate delivery while pending, then clears only an accepted draft', async () => {
    let accept!: () => void;
    send.and.returnValue(
      new Promise((resolve) => {
        accept = () => resolve({ ok: true });
      }),
    );
    c.form.setValue(draft);
    const pending = c.submit();
    await c.submit();
    expect(c.state).toBe('sending');
    expect(send).toHaveBeenCalledTimes(1);
    expect(JSON.parse(send.calls.first().args[1].body)).toEqual({
      email: draft.email,
      message: 'Name: Test Visitor\n\nMessage:\nTest draft',
    });
    accept();
    await pending;
    expect(c.state).toBe('success');
    expect(c.form.controls.message.value).toBe('');
  });
});
