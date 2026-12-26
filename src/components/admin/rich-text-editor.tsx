"use client";

import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import type { ChainedCommands } from "@tiptap/core";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
} from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import { MediaPickerDialog } from "@/components/admin/media/media-picker-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const IMAGE_ONLY_TYPES = ["image"] as const;

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  dir?: "rtl" | "ltr";
  placeholder?: string;
  ariaLabel?: string;
};

type ToolbarButtonProps = {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

function ToolbarButton({ label, active, disabled, onClick, children }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-lg text-slate-600 transition hover:bg-white hover:text-brand-navy hover:shadow-sm disabled:pointer-events-none disabled:opacity-40",
        active &&
          "bg-brand-navy text-white shadow-sm hover:bg-brand-navy hover:text-white",
      )}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <span aria-hidden="true" className="mx-1 h-6 w-px shrink-0 bg-slate-200" />;
}

function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function RichTextEditor({
  value,
  onChange,
  dir = "rtl",
  placeholder,
  ariaLabel,
}: RichTextEditorProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: placeholder ?? "متن خود را اینجا بنویسید…" }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "rte-content focus:outline-none",
        dir,
        "aria-label": ariaLabel ?? "ویرایشگر متن",
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.getHTML()),
  });

  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (!current) return null;
      return {
        bold: current.isActive("bold"),
        italic: current.isActive("italic"),
        underline: current.isActive("underline"),
        strike: current.isActive("strike"),
        h2: current.isActive("heading", { level: 2 }),
        h3: current.isActive("heading", { level: 3 }),
        bulletList: current.isActive("bulletList"),
        orderedList: current.isActive("orderedList"),
        blockquote: current.isActive("blockquote"),
        link: current.isActive("link"),
        alignLeft: current.isActive({ textAlign: "left" }),
        alignCenter: current.isActive({ textAlign: "center" }),
        alignRight: current.isActive({ textAlign: "right" }),
        canUndo: current.can().chain().undo().run(),
        canRedo: current.can().chain().redo().run(),
      };
    },
  });

  function runCommand(action: (chain: ChainedCommands) => ChainedCommands) {
    if (!editor) return;
    action(editor.chain().focus()).run();
  }

  function openLinkDialog() {
    if (!editor) return;
    setLinkUrl(editor.getAttributes("link").href ?? "");
    setLinkOpen(true);
  }

  function handleLinkSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    const url = linkUrl.trim();
    if (url) {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    } else {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    }
    setLinkOpen(false);
  }

  const text = plainText(value);

  return (
    <div className="rte-editor overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition focus-within:border-brand-navy/40 focus-within:shadow-[0_0_0_4px_rgb(18_57_119_/_0.08)]">
      <div
        role="toolbar"
        aria-label="ابزار ویرایش متن"
        className="flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-50/80 px-2 py-2"
      >
        <ToolbarButton
          label="واگرد"
          disabled={!editor || !state?.canUndo}
          onClick={() => runCommand((chain) => chain.undo())}
        >
          <Undo2 className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          label="ازنو"
          disabled={!editor || !state?.canRedo}
          onClick={() => runCommand((chain) => chain.redo())}
        >
          <Redo2 className="size-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton
          label="پررنگ"
          active={state?.bold}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.toggleBold())}
        >
          <Bold className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          label="کج"
          active={state?.italic}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.toggleItalic())}
        >
          <Italic className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          label="زیرخط"
          active={state?.underline}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.toggleUnderline())}
        >
          <Underline className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          label="خط‌خورده"
          active={state?.strike}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.toggleStrike())}
        >
          <Strikethrough className="size-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton
          label="تیتر بزرگ"
          active={state?.h2}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.toggleHeading({ level: 2 }))}
        >
          <Heading2 className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          label="تیتر کوچک"
          active={state?.h3}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.toggleHeading({ level: 3 }))}
        >
          <Heading3 className="size-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton
          label="فهرست نقطه‌ای"
          active={state?.bulletList}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.toggleBulletList())}
        >
          <List className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          label="فهرست شماره‌دار"
          active={state?.orderedList}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.toggleOrderedList())}
        >
          <ListOrdered className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          label="نقل‌قول"
          active={state?.blockquote}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.toggleBlockquote())}
        >
          <Quote className="size-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton
          label="چپ‌چین"
          active={state?.alignLeft}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.setTextAlign("left"))}
        >
          <AlignLeft className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          label="وسط‌چین"
          active={state?.alignCenter}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.setTextAlign("center"))}
        >
          <AlignCenter className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          label="راست‌چین"
          active={state?.alignRight}
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.setTextAlign("right"))}
        >
          <AlignRight className="size-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton label="لینک" active={state?.link} disabled={!editor} onClick={openLinkDialog}>
          <Link2 className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          label="حذف لینک"
          disabled={!editor || !state?.link}
          onClick={() => runCommand((chain) => chain.extendMarkRange("link").unsetLink())}
        >
          <Unlink className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton label="درج تصویر" disabled={!editor} onClick={() => setPickerOpen(true)}>
          <ImagePlus className="size-4" aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          label="خط جداکننده"
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.setHorizontalRule())}
        >
          <Minus className="size-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarDivider />

        <ToolbarButton
          label="حذف قالب‌بندی"
          disabled={!editor}
          onClick={() => runCommand((chain) => chain.unsetAllMarks().clearNodes())}
        >
          <RemoveFormatting className="size-4" aria-hidden="true" />
        </ToolbarButton>
      </div>

      <EditorContent editor={editor} />

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-3.5 py-2 text-[11px] text-slate-400">
        <span>برای درج تصویر، از دکمه «درج تصویر» در نوار ابزار استفاده کنید.</span>
        <span className="shrink-0 tabular-nums">{text.length.toLocaleString("fa-IR")} کاراکتر</span>
      </div>

      <MediaPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        mode="single"
        allowedTypes={IMAGE_ONLY_TYPES}
        onConfirm={(paths) => {
          const path = paths[0];
          if (!path || !editor) return;
          editor.chain().focus().setImage({ src: path }).run();
        }}
      />

      <Dialog open={linkOpen} onOpenChange={setLinkOpen}>
        <DialogContent closeLabel="بستن" className="w-[min(calc(100%_-_2rem),28rem)]">
          <DialogHeader>
            <DialogTitle>درج لینک</DialogTitle>
            <DialogDescription>
              نشانی وب‌سایت یا ایمیل را وارد کنید. برای حذف لینک، کادر را خالی بگذارید.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLinkSubmit} className="mt-4 flex flex-col gap-3">
            <Input
              dir="ltr"
              value={linkUrl}
              onChange={(event) => setLinkUrl(event.target.value)}
              placeholder="https://example.com"
              aria-label="نشانی لینک"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setLinkOpen(false)}>
                انصراف
              </Button>
              <Button type="submit" size="sm">
                ثبت لینک
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
