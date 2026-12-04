import { Component, ElementRef, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: false,
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent {
  readonly emailAddress = 'suhaasbadada.dev@gmail.com';
  readonly emailParts = this.emailAddress.split('@');
  copyState: 'idle' | 'copied' | 'error' = 'idle';

  async copyEmail(): Promise<void> {
    this.copyState = 'idle';
    try {
      await navigator.clipboard.writeText(this.emailAddress);
      this.copyState = 'copied';
    } catch {
      this.copyState = 'error';
    }
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly fb = inject(FormBuilder);
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email]],
    message: ['', [Validators.required, Validators.pattern(/\S/)]],
  });
  state: 'idle' | 'sending' | 'success' | 'error' = 'idle';
  error(key: 'name' | 'email' | 'message'): boolean {
    const field = this.form.controls[key];
    return field.touched && field.invalid;
  }
  async submit(): Promise<void> {
    if (this.state === 'sending') return;
    this.state = 'idle';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.host.nativeElement.querySelector<HTMLElement>('input.ng-invalid,textarea.ng-invalid')?.focus();
      return;
    }
    const { name, email, message } = this.form.getRawValue();
    this.state = 'sending';
    try {
      const response = await fetch('https://formspree.io/f/mnnnkvjn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          message: `Name: ${name.trim()}\n\nMessage:\n${message.trim()}`,
        }),
      });
      if (!response.ok) throw new Error('Message not accepted');
      this.form.reset();
      this.state = 'success';
    } catch {
      this.state = 'error';
    }
  }
}
