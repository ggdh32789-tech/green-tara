import tkinter as tk
from tkinter import messagebox
import time
import threading

WORK = "work"
SHORT_BREAK = "short_break"
LONG_BREAK = "long_break"

WORK_SEC = 25 * 60
SHORT_BREAK_SEC = 5 * 60
LONG_BREAK_SEC = 15 * 60
CYCLES_BEFORE_LONG = 4

MODE_CONFIG = {
    WORK:        ("工作中…", "#f38ba8", WORK_SEC),
    SHORT_BREAK: ("☕ 短休息", "#a6e3a1", SHORT_BREAK_SEC),
    LONG_BREAK:  ("🧘 长休息", "#89b4fa", LONG_BREAK_SEC),
}


class PomodoroTimer:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("番茄时钟")
        self.root.geometry("340x420")
        self.root.resizable(False, False)
        self.root.attributes("-topmost", True)
        self.root.configure(bg="#1e1e2e")

        self.seconds = WORK_SEC
        self.total_seconds = WORK_SEC
        self.running = False
        self.mode = WORK
        self.cycle_count = 0
        self._timer_thread = None
        self._flash_after_ids = []

        self._build_ui()
        self._update_display()
        self.root.protocol("WM_DELETE_WINDOW", self._on_close)
        self.root.mainloop()

    def _build_ui(self):
        self.title_label = tk.Label(self.root, text="🍅 番茄时钟",
                                    font=("Microsoft YaHei", 16, "bold"),
                                    fg="#cdd6f4", bg="#1e1e2e")
        self.title_label.pack(pady=(30, 10))

        self.mode_frame = tk.Frame(self.root, bg="#1e1e2e")
        self.mode_frame.pack(pady=(0, 10))
        self.mode_label = tk.Label(self.mode_frame, text="工作中…",
                                   font=("Microsoft YaHei", 11),
                                   fg="#f38ba8", bg="#1e1e2e")
        self.mode_label.pack()

        self.timer_frame = tk.Frame(self.root, bg="#313244", width=240, height=140)
        self.timer_frame.pack(pady=10)
        self.timer_frame.pack_propagate(False)
        self.time_label = tk.Label(self.timer_frame, text="25:00",
                                   font=("Consolas", 48, "bold"),
                                   fg="#cdd6f4", bg="#313244")
        self.time_label.pack(expand=True)

        self.cycle_label = tk.Label(self.root, text="第 1 轮",
                                    font=("Microsoft YaHei", 10),
                                    fg="#a6adc8", bg="#1e1e2e")
        self.cycle_label.pack(pady=(0, 15))

        btn_frame = tk.Frame(self.root, bg="#1e1e2e")
        btn_frame.pack(pady=5)

        self.start_btn = tk.Button(btn_frame, text="开始",
                                   font=("Microsoft YaHei", 11), width=8,
                                   bg="#a6e3a1", fg="#1e1e2e",
                                   activebackground="#94d89d",
                                   relief="flat", cursor="hand2",
                                   command=self._toggle_timer)
        self.start_btn.pack(side="left", padx=6)

        self.reset_btn = tk.Button(btn_frame, text="重置",
                                   font=("Microsoft YaHei", 11), width=8,
                                   bg="#f38ba8", fg="#1e1e2e",
                                   activebackground="#e07a96",
                                   relief="flat", cursor="hand2",
                                   command=self._reset)
        self.reset_btn.pack(side="left", padx=6)

        self.skip_btn = tk.Button(btn_frame, text="跳过",
                                  font=("Microsoft YaHei", 11), width=8,
                                  bg="#89b4fa", fg="#1e1e2e",
                                  activebackground="#7aa5e8",
                                  relief="flat", cursor="hand2",
                                  command=self._skip)
        self.skip_btn.pack(side="left", padx=6)

        self.progress_canvas = tk.Canvas(self.root, width=280, height=6,
                                         bg="#313244", highlightthickness=0)
        self.progress_canvas.pack(pady=(20, 10))
        self.progress_bar = self.progress_canvas.create_rectangle(
            0, 0, 0, 6, fill="#a6e3a1", outline="")

    def _toggle_timer(self):
        if self.running:
            self.running = False
            self._timer_thread = None
            self.start_btn.config(text="继续", bg="#f9e2af")
        else:
            self.running = True
            self.start_btn.config(text="暂停", bg="#f9e2af",
                                  activebackground="#f0d89e")
            self._timer_thread = threading.Thread(target=self._countdown,
                                                  daemon=True)
            self._timer_thread.start()

    def _countdown(self):
        while self.running and self.seconds > 0:
            time.sleep(1)
            if not self.running:
                return
            self.seconds -= 1
            self.root.after(0, self._update_display)
        if self.running:
            self.running = False
            self.root.after(0, self._timer_done)

    def _timer_done(self):
        finished = self.mode
        self._advance_mode()
        self.start_btn.config(text="开始", bg="#a6e3a1")
        self._timer_thread = None
        self._update_display(force=True)
        self._flash_alert(finished)

    def _reset(self):
        self.running = False
        self._timer_thread = None
        self.mode = WORK
        self.cycle_count = 0
        self.seconds = WORK_SEC
        self.total_seconds = WORK_SEC
        self.start_btn.config(text="开始", bg="#a6e3a1")
        self._update_display(force=True)

    def _skip(self):
        self.running = False
        self._timer_thread = None
        self._advance_mode()
        self.start_btn.config(text="开始", bg="#a6e3a1")
        self._update_display(force=True)

    def _advance_mode(self):
        if self.mode == WORK:
            self.cycle_count += 1
            if self.cycle_count % CYCLES_BEFORE_LONG == 0:
                self.mode = LONG_BREAK
                self.seconds = LONG_BREAK_SEC
                self.total_seconds = LONG_BREAK_SEC
            else:
                self.mode = SHORT_BREAK
                self.seconds = SHORT_BREAK_SEC
                self.total_seconds = SHORT_BREAK_SEC
        else:
            self.mode = WORK
            self.seconds = WORK_SEC
            self.total_seconds = WORK_SEC

    def _update_display(self, force=False):
        m, s = divmod(self.seconds, 60)
        self.time_label.config(text=f"{m:02d}:{s:02d}")

        text, color, total = MODE_CONFIG[self.mode]
        if force or self.mode_label.cget("text") != text:
            self.mode_label.config(text=text, fg=color)

        if force:
            self.cycle_label.config(text=f"第 {self.cycle_count + 1} 轮")

        ratio = (self.total_seconds - self.seconds) / self.total_seconds
        w = int(280 * ratio)
        self.progress_canvas.coords(self.progress_bar, 0, 0, w, 6)

    def _flash_alert(self, finished_mode):
        colors = ["#f38ba8", "#f9e2af"]
        capture_ids = []

        def flash(count=0):
            if count >= 6:
                self.root.configure(bg="#1e1e2e")
                return
            c = colors[count % 2]
            self.root.configure(bg=c)
            aid = self.root.after(300, flash, count + 1)
            capture_ids.append(aid)

        flash()
        self._flash_after_ids = capture_ids

        msg = "休息一下！" if finished_mode == WORK else "继续工作！"
        aid = self.root.after(100, lambda: messagebox.showinfo("时间到！", msg))
        capture_ids.append(aid)

    def _on_close(self):
        self.running = False
        for aid in self._flash_after_ids:
            try:
                self.root.after_cancel(aid)
            except Exception:
                pass
        self.root.destroy()


if __name__ == "__main__":
    PomodoroTimer()
