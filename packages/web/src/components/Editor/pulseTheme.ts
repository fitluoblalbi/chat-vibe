import { EditorView } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
import { Extension } from '@codemirror/state'

const colors = {
  bg:       '#111420',
  bgLine:   '#14172299',
  gutterBg: '#111420',
  gutterFg: '#3d3f5a',
  gutterActive: '#eeeef5',
  selection: '#7c6ef530',
  cursor:   '#7c6ef5',
  text:     '#eeeef5',
  comment:  '#3d3f5a',
  keyword:  '#c07ef5',
  fn:       '#6ab0f5',
  string:   '#5fd4a4',
  number:   '#f5a157',
  type:     '#f5d76e',
  operator: '#9395b0',
  variable: '#eeeef5',
  property: '#6ab0f5',
  tag:      '#f07070',
  attr:     '#f5a157',
  meta:     '#9395b0',
}

// Base editor theme
const baseTheme = EditorView.theme({
  '&': {
    color: colors.text,
    backgroundColor: colors.bg,
    height: '100%',
    fontSize: '13px',
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
  },
  '.cm-content': {
    caretColor: colors.cursor,
    padding: '16px 0',
    lineHeight: '1.7',
  },
  '.cm-cursor, .cm-dropCursor': {
    borderLeftColor: colors.cursor,
    borderLeftWidth: '2px',
  },
  '&.cm-focused .cm-cursor': { borderLeftColor: colors.cursor },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
    backgroundColor: colors.selection,
  },
  '.cm-panels': { backgroundColor: '#0c0e18', color: colors.text },
  '.cm-panels.cm-panels-top': { borderBottom: '1px solid #1f2235' },
  '.cm-panels.cm-panels-bottom': { borderTop: '1px solid #1f2235' },
  '.cm-searchMatch': { backgroundColor: '#f5a15730', outline: '1px solid #f5a15760' },
  '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: '#f5a15760' },
  '.cm-activeLine': { backgroundColor: colors.bgLine },
  '.cm-selectionMatch': { backgroundColor: '#7c6ef520' },
  '&.cm-focused .cm-matchingBracket, &.cm-focused .cm-nonmatchingBracket': {
    backgroundColor: '#7c6ef540',
  },
  '.cm-gutters': {
    backgroundColor: colors.gutterBg,
    color: colors.gutterFg,
    border: 'none',
    paddingRight: '4px',
    minWidth: '44px',
    borderRight: '1px solid #1f2235',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'transparent',
    color: colors.gutterActive,
  },
  '.cm-lineNumbers .cm-gutterElement': {
    padding: '0 8px 0 4px',
    minWidth: '32px',
    textAlign: 'right',
  },
  '.cm-foldPlaceholder': {
    backgroundColor: '#1f2235',
    border: '1px solid #3d3f5a',
    color: colors.text,
    borderRadius: '4px',
    padding: '0 6px',
  },
  '.cm-tooltip': {
    border: '1px solid #1f2235',
    backgroundColor: '#0c0e18',
    borderRadius: '8px',
  },
  '.cm-tooltip .cm-tooltip-arrow:before': { borderTopColor: '#1f2235' },
  '.cm-tooltip .cm-tooltip-arrow:after': { borderTopColor: '#0c0e18' },
  '.cm-tooltip-autocomplete': {
    '& > ul > li[aria-selected]': {
      backgroundColor: '#7c6ef520',
      color: colors.text,
    },
  },
  '.cm-scroller': { overflow: 'auto' },
}, { dark: true })

// Syntax highlight style
const pulseHighlight = HighlightStyle.define([
  { tag: t.keyword,               color: colors.keyword,   fontStyle: 'italic' },
  { tag: [t.name, t.deleted, t.character, t.propertyName, t.macroName],
                                  color: colors.variable },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.labelName],
                                  color: colors.fn },
  { tag: [t.color, t.constant(t.name), t.standard(t.name)],
                                  color: colors.number },
  { tag: [t.definition(t.name), t.separator],
                                  color: colors.text },
  { tag: [t.typeName, t.className, t.number, t.changed, t.annotation, t.modifier, t.self, t.namespace],
                                  color: colors.type },
  { tag: [t.operator, t.operatorKeyword, t.url, t.escape, t.regexp, t.link, t.special(t.string)],
                                  color: colors.operator },
  { tag: [t.meta, t.comment],     color: colors.comment,   fontStyle: 'italic' },
  { tag: t.strong,                fontWeight: 'bold' },
  { tag: t.emphasis,              fontStyle: 'italic' },
  { tag: t.strikethrough,         textDecoration: 'line-through' },
  { tag: t.link,                  color: colors.string,    textDecoration: 'underline' },
  { tag: t.heading,               color: colors.keyword,   fontWeight: 'bold' },
  { tag: [t.atom, t.bool, t.special(t.variableName)],
                                  color: colors.number },
  { tag: [t.processingInstruction, t.string, t.inserted],
                                  color: colors.string },
  { tag: t.invalid,               color: colors.tag },
])

export const pulseTheme: Extension = [
  baseTheme,
  syntaxHighlighting(pulseHighlight),
]
