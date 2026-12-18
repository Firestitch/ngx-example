import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';

import { FsColorScheme, FsColorSchemeType } from '@firestitch/style';


interface FsExampleColorSchemeOption {
  value: FsColorSchemeType;
  name: string;
  icon: string;
}

const COLOR_SCHEMES: FsExampleColorSchemeOption[] = [
  { value: 'light', name: 'Light', icon: 'light_mode' },
  { value: 'dark', name: 'Dark', icon: 'dark_mode' },
  { value: 'system', name: 'System', icon: 'desktop_windows' },
];

const STORAGE_KEY = 'fs-example-color-scheme';

/**
 * The examples page's light / dark / system switch, in the header before the
 * npm and GitHub links. It drives @firestitch/style's FsColorScheme, which marks
 * <html>, so every example on the page and every package inside them switch
 * together.
 *
 * REMEMBERED, unlike FsColorScheme itself: the examples page is the app here,
 * so it keeps the choice in localStorage and restores it on load. With nothing
 * stored the page starts light, which is how every playground looked before the
 * switch existed.
 */
@Component({
  selector: 'fs-example-color-scheme',
  templateUrl: './fs-example-color-scheme.component.html',
  styleUrls: ['./fs-example-color-scheme.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    MatIcon,
    MatTooltip,
  ],
})
export class FsExampleColorSchemeComponent {

  public readonly colorSchemes = COLOR_SCHEMES;

  private _colorScheme = inject(FsColorScheme);

  public readonly colorScheme = this._colorScheme.colorScheme;

  public readonly resolved = this._colorScheme.resolved;

  public readonly index = computed(() => {
    return COLOR_SCHEMES.findIndex((option) => option.value === this.colorScheme());
  });

  constructor() {
    this._colorScheme.set(this._stored() ?? 'light');
  }

  public select(colorScheme: FsColorSchemeType): void {
    this._colorScheme.set(colorScheme);
    this._store(colorScheme);
  }

  /**
   * Guarded: storage throws where it is blocked (private windows, sandboxed
   * iframes) and is absent when rendering on the server.
   */
  private _stored(): FsColorSchemeType | null {
    try {
      const stored = globalThis.localStorage?.getItem(STORAGE_KEY);

      return COLOR_SCHEMES.some((option) => option.value === stored)
        ? stored as FsColorSchemeType
        : null;
    } catch {
      return null;
    }
  }

  private _store(colorScheme: FsColorSchemeType): void {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, colorScheme);
    } catch {
      // Not remembered; the switch still works for this visit
    }
  }

}
