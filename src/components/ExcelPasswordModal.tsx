/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Модальное окно ввода пароля перед скачиванием книги Excel (.xlsx)
 */

import React, { useEffect, useRef, useState } from 'react';
import { Lock, X, Eye, EyeOff, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { verifyExcelPassword } from '../logic/excelPassword';

interface ExcelPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthorizedExport: () => Promise<void> | void;
}

const MAX_FAILED_ATTEMPTS = 5;
const COOLDOWN_MS = 10_000;

export const ExcelPasswordModal: React.FC<ExcelPasswordModalProps> = ({
  isOpen,
  onClose,
  onAuthorizedExport,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPassword('');
    setShowPassword(false);
    setErrorMessage(null);
    setIsSubmitting(false);

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, isSubmitting]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const now = Date.now();
    if (lockedUntil > now) {
      const waitSec = Math.ceil((lockedUntil - now) / 1000);
      setErrorMessage(`Слишком много неверных попыток. Повторите через ${waitSec} сек.`);
      return;
    }

    if (!password.trim()) {
      setErrorMessage('Введите пароль для скачивания отчета Excel.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const isValid = await verifyExcelPassword(password);
      if (!isValid) {
        const nextFails = failedAttempts + 1;
        if (nextFails >= MAX_FAILED_ATTEMPTS) {
          setFailedAttempts(0);
          setLockedUntil(Date.now() + COOLDOWN_MS);
          setErrorMessage('Слишком много неверных попыток. Повторите через 10 сек.');
        } else {
          setFailedAttempts(nextFails);
          setErrorMessage('Неверный пароль. Доступ к скачиванию Excel закрыт.');
        }
        setPassword('');
        setIsSubmitting(false);
        inputRef.current?.focus();
        return;
      }

      setFailedAttempts(0);
      setLockedUntil(0);
      setPassword('');
      onClose();
      await onAuthorizedExport();
    } catch (err) {
      console.error('Ошибка проверки пароля Excel:', err);
      setErrorMessage('Не удалось проверить пароль. Попробуйте снова.');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="excel-password-modal-title"
      data-testid="excel-password-modal"
    >
      <div
        className="fixed inset-0"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/95">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
              <Lock className="w-4.5 h-4.5 text-emerald-400" />
            </div>
            <div>
              <h2
                id="excel-password-modal-title"
                className="text-sm font-bold text-white leading-tight"
              >
                Доступ к экспорту Excel (.xlsx)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Введите пароль для загрузки расчетной книги
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Закрыть окно ввода пароля"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="excel-export-password"
              className="block text-xs font-medium text-slate-300"
            >
              Пароль
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                id="excel-export-password"
                data-testid="excel-password-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                autoComplete="off"
                placeholder="Введите пароль"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 px-3.5 py-2.5 pr-10 text-sm text-white placeholder-slate-500 outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMessage && (
            <div
              data-testid="excel-password-error"
              className="flex items-start gap-2 rounded-xl bg-rose-950/60 border border-rose-700/60 px-3.5 py-2.5 text-xs text-rose-200"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer disabled:opacity-50"
            >
              Отмена
            </button>
            <button
              type="submit"
              data-testid="excel-password-submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/50 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Проверка...' : 'Скачать Excel'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
