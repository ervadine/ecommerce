import { resetAuthState} from './authSlice';
import { resetOrder} from './orderSlice';
import { resetMessages } from './messageSlice';
import { resetCart} from './cartSlice';
import { resetReview} from './reviewSlice';

export const resetAllSlices = () => (dispatch) => {
  dispatch(resetAuthState());
  dispatch(resetOrder());
  dispatch(resetMessages());
  dispatch(resetCart());
   dispatch(resetReview());
};