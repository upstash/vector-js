"use client"
import { useState } from 'react';
import { UpsertPayload, UpsertResponse } from '../api/upsert/types';

export default function UploadData() {
  const [inputFields, setInputFields] = useState([
    { text: 'The sky is clear and blue today.' },
    { text: 'I love learning about machine learning and artificial intelligence.' },
    { text: 'Sun sets beautifully over the mountains.' },
    { text: 'He enjoys reading books on deep learning and neural networks.' },
    { text: 'Clouds are forming in the sky as the day progresses.' },
  ]);
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [response, setResponse] = useState<string[]>([])

  const handleInputChange = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const newInputFields = [...inputFields];
    newInputFields[index].text = event.target.value;
    setInputFields(newInputFields);
  };

  const handleSendData = async () => {
    const validInputs = inputFields.filter(field => field.text.trim() !== '');

    if (validInputs.length === 0) {
      alert('Please fill in at least one valid field.');
      return;
    }

    setPending(true)
    setError("")

    
    try {
      const payload: UpsertPayload = {
        texts: validInputs.map(field => field.text)
      }
      const res = await fetch('/api/upsert', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`The API responded with ${res.status}`);
      const { result } = await res.json() as UpsertResponse;
      console.log(result);
      
      setResponse(result.map(({id}) => id))
    } catch (error) {
      console.error('Error uploading data:', error);
      setError('The request failed. Check the environment variables and the server logs.');
    } finally {
      setPending(false)
    }
  };

  return (
    <div>
      <h2 className="text-lg font-medium">
        We will start by upserting data to the index.
      </h2>
      
      {inputFields.map((field, index) => (
        <div key={index} className="flex items-center gap-1 mt-2">
          <input
            disabled={true}
            type="text"
            value={field.text}
            onChange={(e) => handleInputChange(index, e)}
            className="field"
            aria-label={`Input ${index + 1}`}
          />
        </div>
      ))}

      <div className="flex gap-2 mt-2 justify-end">

        <button
          disabled={pending}
          onClick={handleSendData}
          className="button"
        >
          {pending ? "Upserting..." : "Upsert"}
        </button>
      </div>

      {error && <p role="alert" className="mt-4">{error}</p>}
      
      {response.length !== 0 && 
        <div className="panel break-all">
          <h2 className="pb-2 font-medium">
            Vector IDs:
          </h2>
          <ul>
            {response.map((id, index) => <li key={index}>{id}</li>)}
          </ul>
        </div>
      }
    </div>
  );
}
