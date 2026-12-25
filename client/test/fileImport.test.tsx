import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { FileDropArea } from '../src/components/FileDropArea';
import { noteApi } from '../src/api/noteApi';

function dropFiles(...files: File[]): void {
  fireEvent.drop(screen.getByRole('main'), { dataTransfer: { files } });
}

describe('dropping files', () => {
  afterEach(() => jest.restoreAllMocks());

  it('creates a note from a text file and escapes its markup', async () => {
    const create = jest.spyOn(noteApi, 'create').mockImplementation(jest.fn());
    const onImported = jest.fn();
    render(
      <FileDropArea heading="Notes" actions={null} onImported={onImported}>
        List
      </FileDropArea>,
    );

    dropFiles(new File(['one\n<two>'], 'Shopping list.txt'));

    await waitFor(() => expect(onImported).toHaveBeenCalled());
    expect(create).toHaveBeenCalledWith({
      title: 'Shopping list',
      content: '<p>one</p><p>&lt;two&gt;</p>',
    });
  });

  it('explains why an unsupported file was skipped', async () => {
    const create = jest.spyOn(noteApi, 'create');
    render(
      <FileDropArea heading="Notes" actions={null} onImported={jest.fn()}>
        List
      </FileDropArea>,
    );

    dropFiles(new File(['x'], 'photo.png'));

    expect(await screen.findByRole('alert')).toHaveTextContent('photo.png: Only');
    expect(create).not.toHaveBeenCalled();
  });
});
