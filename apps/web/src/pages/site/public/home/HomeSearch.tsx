import { SPACE_NAME_MAX_LENGTH } from '@masaha/shared/spaces';
import { useCopy } from '@shared/copy';
import { Button, Card, Field, Input, SearchIcon } from '@shared/design-system';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { SITE_PATHS } from '../../navigation';

/**
 * The opening's search, in a card of its own: a named search box and «بحث», opening the Directory
 * with what was typed. Its label is not drawn, so the field keeps no gap for it.
 */
export function HomeSearch() {
  const words = useCopy().site.home.search;
  const navigate = useNavigate();
  const [text, setText] = useState('');

  return (
    <Card className="p-3 md:p-4">
      <form
        role="search"
        className="flex w-full flex-col gap-2 md:flex-row md:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          const q = text.trim();
          void navigate(SITE_PATHS.spaces + (q === '' ? '' : `?q=${encodeURIComponent(q)}`));
        }}
      >
        <Field label={<span className="sr-only">{words.label}</span>} className="flex-1 gap-0">
          <Input
            type="search"
            maxLength={SPACE_NAME_MAX_LENGTH}
            placeholder={words.placeholder}
            startIcon={<SearchIcon />}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
            }}
          />
        </Field>
        <Button variant="main" type="submit">
          {words.submit}
        </Button>
      </form>
    </Card>
  );
}
