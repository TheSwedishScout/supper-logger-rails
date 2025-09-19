// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "supper-logger-rails" is now active!');

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const disposable = vscode.commands.registerCommand('supper-logger-rails.insertLogg', () => {
		 const editor = vscode.window.activeTextEditor;
    if (!editor) {return;}

    const doc = editor.document;
    const selection = editor.selection;
    let selectedText = doc.getText(selection);
		if (!selectedText) {
			const wordRange = doc.getWordRangeAtPosition(selection.active);
			selectedText = wordRange ? doc.getText(wordRange) : '';
		}

    // Detect file type
    const isRuby = doc.languageId === 'ruby';
    const isErb = doc.languageId === 'erb'; // VS Code uses 'erb' for ERB files

    if (!isRuby && !isErb) {
      vscode.window.showInformationMessage('This command only works in Ruby or ERB files');
      return;
    }

    let logLine: string;

    if (isErb) {
      // ERB file
      const lineText = doc.lineAt(selection.start.line).text;
      const cursorPos = selection.start.character;

      // Check if cursor is inside <% ... %>
      const afterCursor = lineText.slice(cursorPos);

      const insideRuby = afterCursor.includes('%>');

      if (insideRuby) {
        logLine = `<% Rails.logger.debug{"${selectedText} -> #{${selectedText || '""'}.inspect}"} %>`;
      }
    }

		logLine ||= `Rails.logger.debug{"${selectedText} -> #{${selectedText || '""'}.inspect}"}`;

    editor.edit(editBuilder => {
      const position = selection.end;
			const isLastLine = position.line === doc.lineCount - 1;
			if (isLastLine && doc.lineAt(position.line).text.length !== 0) {
				editBuilder.insert(new vscode.Position(position.line, doc.lineAt(position.line).text.length), '\n');
			}
      editBuilder.insert(new vscode.Position(position.line + 1, 0), logLine + '\n');
    });
		
	});

	context.subscriptions.push(disposable);
}

// This method is called when your extension is deactivated
export function deactivate() {}
