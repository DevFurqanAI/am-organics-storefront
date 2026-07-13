import type {Route} from './+types/pages.ingredients';
import {IngredientsCatalog} from '~/components/IngredientsCatalog';

export const meta: Route.MetaFunction = () => {
  return [{title: 'AM Organics | Ingredients'}];
};

export default function IngredientsPage() {
  return <IngredientsCatalog />;
}
