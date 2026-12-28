import { useStore } from '../storage/store';
import { Modal } from '../components/Modal';
import { Dropzone } from './Dropzone';

/** Choose from the library, or upload on the spot. */
export function ImagePicker({ onPick, onClose, section = null }: { onPick: (id: string) => void; onClose: () => void; section?: string | null }) {
  const images = useStore((s) => s.project.images);
  const urls = useStore((s) => s.urls);
  return (
    <Modal title="Choose a photograph" onClose={onClose}>
      <Dropzone compact section={section} onDone={(ids) => onPick(ids[0])} />
      {images.length === 0 ? <p className="muted center">Your library is empty.</p> : (
        <div className="picker-grid">
          {images.map((m) => (
            <button key={m.id} className="picker-item" onClick={() => onPick(m.id)} title={m.name}>
              <img src={urls[m.id]} alt={m.name} />
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
